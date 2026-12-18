import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { MailService } from '../mail/mail.service.js';
import { ForgotPasswordDto } from './dtos/forgot-password.dto.js';
import { ResetPasswordDto } from './dtos/reset-password.dto.js';
import { ChangePasswordDto } from './dtos/change-password.dto.js';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}

  async generateTokens(userId: string, email: string) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: userId,
        email,
        type: 'access',
      },
      {
        expiresIn: '15m',
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        type: 'refresh',
        jti: randomUUID(),
      },
      {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    return { accessToken, refreshToken };
  }

  async register(body: { email: string; password: string }) {
    const { email, password } = body;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await this.usersService.create(email, passwordHash);

    return {
      isSuccess: true,
      email: user.email,
    };
  }
  async login(body: { email: string; password: string }) {
    const { email, password } = body;
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const userId = user._id.toString();

    const tokens = await this.generateTokens(userId, user.email);

    await this.usersService.saveRefreshTokenHash(
      userId,
      hashToken(tokens.refreshToken),
    );

    return tokens;
  }
  async refresh(refreshToken: string) {
    let payload: { sub: string; type: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(user._id.toString(), user.email);

    const updatedUser = await this.usersService.rotateRefreshTokenHash(
      user._id.toString(),
      hashToken(refreshToken),
      hashToken(tokens.refreshToken),
    );

    if (!updatedUser) {
      throw new UnauthorizedException('Refresh token expired or revoked');
    }

    return tokens;
  }
  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return {
      id: user._id.toString(),
      email: user.email,
    };
  }
  async logout(refreshToken?: string) {
    if (!refreshToken) return;

    let payload: { sub: string; type: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      return;
    }

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
      return;
    }

    await this.usersService.revokeRefreshTokenHash(
      payload.sub,
      hashToken(refreshToken),
    );
  }

  async forgotPassword(body: ForgotPasswordDto) {
    const { email } = body;

    const response = {
      message:
        'If an account exists with this email, a password reset link will be sent.',
    };

    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256').update(token).digest('hex');

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const userExists = await this.usersService.setPasswordResetToken(
      email,
      tokenHash,
      expiresAt,
    );

    if (userExists) {
      try {
        await this.mailService.sendPasswordResetEmail(email, token);
      } catch (error) {
        const mailError =
          error && typeof error === 'object'
            ? (error as {
                code?: string;
                responseCode?: number;
                command?: string;
              })
            : undefined;

        this.logger.error(
          `Password reset email delivery failed (code=${mailError?.code ?? 'UNKNOWN'}, responseCode=${mailError?.responseCode ?? 'N/A'}, command=${mailError?.command ?? 'N/A'}).`,
        );
      }
    }

    return response;
  }

  async resetPassword(body: ResetPasswordDto) {
    const { token, password } = body;

    const tokenHash = createHash('sha256').update(token).digest('hex');

    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password exceeds the maximum supported length.',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const isUpdated = await this.usersService.resetPassword(
      tokenHash,
      hashedPassword,
    );

    if (!isUpdated) {
      throw new BadRequestException('Invalid or expired password reset token.');
    }

    return {
      message: 'Password reset successfully.',
    };
  }

  async changePassword(body: ChangePasswordDto, userId: string) {
    const { currentPassword, newPassword } = body;
    if (currentPassword === newPassword)
      throw new BadRequestException('Current and new password are the same');

    if (Buffer.byteLength(newPassword, 'utf8') > 72) {
      throw new BadRequestException(
        'Password exceeds the maximum supported length.',
      );
    }

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const tokens = await this.generateTokens(userId, user.email);

    const isUpdated = await this.usersService.changePassword(
      currentPassword,
      hashedPassword,
      userId,
      hashToken(tokens.refreshToken),
    );

    if (!isUpdated) {
      throw new BadRequestException('Password could not be changed');
    }

    return tokens;
  }
}
