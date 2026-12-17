import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Todo } from './schemas/todo.schema.js';
import { Model, Types } from 'mongoose';
import type { QueryFilter } from 'mongoose';
import { CreateToDo } from './dtos/create-todo.dto.js';
import { FilterTodoDto, TodoStatus } from './dtos/filter-todo.dto.js';
import { UpdateToDo } from './dtos/update-todo.dto.js';

@Injectable()
export class TodosService {
  constructor(
    @InjectModel(Todo.name)
    private readonly todoModel: Model<Todo>,
  ) {}
  async findAll(userId: string, filters: FilterTodoDto) {
    const query: QueryFilter<Todo> = {
      user: new Types.ObjectId(userId),
    };

    if (filters.status === TodoStatus.COMPLETED) {
      query.completed = true;
    }

    if (filters.status === TodoStatus.ACTIVE) {
      query.completed = false;
    }

    return this.todoModel.find(query).exec();
  }
  async findOne(id: string, userId: string) {
    const foundTodo = await this.todoModel
      .findOne({ _id: id, user: userId })
      .exec();
    if (!foundTodo) {
      throw new NotFoundException({
        message: 'Todo not found',
        error: 'Not Found',
        statusCode: 404,
      });
    }
    return foundTodo;
  }
  async create(body: CreateToDo, userId: string) {
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);

    if (endDate < startDate)
      throw new UnprocessableEntityException(
        'End date cannot be earlier than start date!',
      );
    const newTodo = await this.todoModel.create({
      ...body,
      startDate,
      endDate,
      user: userId,
    });
    return newTodo;
  }
  async update(id: string, body: UpdateToDo, userId: string) {
    const existingTodo = await this.findOne(id, userId);

    const startDate = body.startDate
      ? new Date(body.startDate)
      : existingTodo.startDate;
    const endDate = body.endDate
      ? new Date(body.endDate)
      : existingTodo.endDate;

    if (endDate < startDate)
      throw new UnprocessableEntityException(
        'End date cannot be earlier than start date!',
      );
    const todo = await this.todoModel.findOneAndUpdate(
      { _id: id, user: userId },
      { ...body, startDate, endDate },
      {
        new: true,
      },
    );
    if (!todo) {
      throw new NotFoundException('Todo not found');
    }
    return todo;
  }
  async delete(id: string, userId: string) {
    const deletedTodo = await this.todoModel.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!deletedTodo) {
      throw new NotFoundException('Todo not found');
    }

    return { message: 'Todo deleted successfully' };
  }
  async status(userId: string) {
    const [allTasks, activeTodos, completedTodos] = await Promise.all([
      this.todoModel.countDocuments({ user: userId }),
      this.todoModel.countDocuments({
        user: userId,
        completed: false,
      }),
      this.todoModel.countDocuments({
        user: userId,
        completed: true,
      }),
    ]);

    return {
      allTasks,
      activeTodos,
      completedTodos,
    };
  }
}
