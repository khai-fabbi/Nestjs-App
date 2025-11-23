import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { isPrismaNotFoundError } from 'src/shared/helpers';
import { PrismaService } from 'src/shared/services/prisma.service';
import {
  CreatePostDto,
  UpdatePostDto,
  PostResponseDto,
  PostsListResponseDto,
  DeletePostResponseDto,
} from './posts.dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createPostDto: CreatePostDto,
    authorId: number,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.prisma.post.create({
        data: {
          ...createPostDto,
          authorId,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
      return new PostResponseDto(post);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to create post');
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    authorId?: number,
  ): Promise<PostsListResponseDto> {
    try {
      const skip = (page - 1) * limit;
      const where = authorId ? { authorId } : {};

      const [posts, total] = await Promise.all([
        this.prisma.post.findMany({
          where,
          skip,
          take: limit,
          include: {
            author: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.post.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return new PostsListResponseDto({
        posts: posts.map((post) => new PostResponseDto(post)),
        total,
        page,
        limit,
        totalPages,
      });
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to fetch posts');
    }
  }

  async findOne(id: number): Promise<PostResponseDto> {
    try {
      const post = await this.prisma.post.findUniqueOrThrow({
        where: { id },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
      return new PostResponseDto(post);
    } catch (error) {
      console.error(error);
      if (isPrismaNotFoundError(error)) {
        throw new NotFoundException('Post not found');
      }
      throw new InternalServerErrorException('Failed to fetch post');
    }
  }

  async update(
    id: number,
    updatePostDto: UpdatePostDto,
    userId: number,
  ): Promise<PostResponseDto> {
    try {
      // First check if post exists and user owns it
      const existingPost = await this.prisma.post.findUniqueOrThrow({
        where: { id },
      });

      if (existingPost.authorId !== userId) {
        throw new ForbiddenException('You can only update your own posts');
      }

      const post = await this.prisma.post.update({
        where: { id },
        data: updatePostDto,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return new PostResponseDto(post);
    } catch (error) {
      console.error(error);
      if (isPrismaNotFoundError(error)) {
        throw new NotFoundException('Post not found');
      }
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update post');
    }
  }

  async remove(id: number, userId: number): Promise<DeletePostResponseDto> {
    try {
      // First check if post exists and user owns it
      const existingPost = await this.prisma.post.findUniqueOrThrow({
        where: { id },
      });

      if (existingPost.authorId !== userId) {
        throw new ForbiddenException('You can only delete your own posts');
      }

      await this.prisma.post.delete({
        where: { id },
      });

      return new DeletePostResponseDto({
        message: 'Post deleted successfully',
      });
    } catch (error) {
      console.error(error);
      if (isPrismaNotFoundError(error)) {
        throw new NotFoundException('Post not found');
      }
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete post');
    }
  }
}
