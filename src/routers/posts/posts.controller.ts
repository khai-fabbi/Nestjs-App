import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AuthType } from 'src/shared/constants/auth.constant';
import { ActiveUser } from 'src/shared/decorators/active-user.decorator';
import { Auth } from 'src/shared/decorators/auth.decorator';
import {
  CreatePostDto,
  DeletePostResponseDto,
  PostResponseDto,
  PostsListResponseDto,
  UpdatePostDto,
} from './posts.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Auth([AuthType.Bearer])
  @Post()
  async create(
    @Body() createPostDto: CreatePostDto,
    @ActiveUser('userId') userId: number,
  ): Promise<PostResponseDto> {
    return this.postsService.create(createPostDto, userId);
  }

  @Get()
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('authorId', new ParseIntPipe({ optional: true })) authorId?: number,
  ): Promise<PostsListResponseDto> {
    return this.postsService.findAll(page, limit, authorId);
  }

  @Auth([AuthType.Bearer])
  @Get('my/posts')
  async getMyPosts(
    @ActiveUser('userId') userId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<PostsListResponseDto> {
    return this.postsService.findAll(page, limit, userId);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PostResponseDto> {
    return this.postsService.findOne(id);
  }

  @Auth([AuthType.Bearer])
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostResponseDto> {
    return this.postsService.update(id, updatePostDto, userId);
  }

  @Auth([AuthType.Bearer])
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
  ): Promise<DeletePostResponseDto> {
    return this.postsService.remove(id, userId);
  }
}
