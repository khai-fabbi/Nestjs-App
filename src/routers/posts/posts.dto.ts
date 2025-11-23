import { IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  content?: string;
}

export class UpdatePostDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;
}

export class PostResponseDto {
  id: number;
  title: string;
  content: string | null;
  authorId: number;
  createdAt: Date;
  updatedAt: Date;
  author?: {
    id: number;
    name: string;
    email: string;
  };

  constructor(partial: Partial<PostResponseDto>) {
    Object.assign(this, partial);
  }
}

export class PostsListResponseDto {
  posts: PostResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;

  constructor(partial: Partial<PostsListResponseDto>) {
    Object.assign(this, partial);
  }
}

export class DeletePostResponseDto {
  message: string;

  constructor(partial: Partial<DeletePostResponseDto>) {
    Object.assign(this, partial);
  }
}
