import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const cleanText = (value: unknown) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : value;

export class CommunityFeedQueryDto {
  @Transform(({ value }) => (value === undefined ? 1 : Number(value)))
  @IsInt()
  @Min(1)
  @Max(1000)
  page = 1;

  @Transform(({ value }) => (value === undefined ? 'trending' : value))
  @IsIn(['latest', 'trending', 'popular', 'following'])
  sort: 'latest' | 'trending' | 'popular' | 'following' = 'trending';

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z0-9._-]{1,24}$/)
  symbol?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().replace(/^#/, '').toLowerCase() : value,
  )
  @IsString()
  @Matches(/^[\p{L}\p{N}_]{1,30}$/u)
  hashtag?: string;
}

export class CreateCommunityPostDto {
  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(140)
  title?: string;

  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content!: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z0-9._-]{1,24}$/)
  symbol?: string;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(48)
  category?: string;

  @IsOptional()
  @IsIn(['BULLISH', 'BEARISH', 'NEUTRAL'])
  sentiment?: 'BULLISH' | 'BEARISH' | 'NEUTRAL';

  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().replace(/^#/, '').toLowerCase())
      : value,
  )
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(30, { each: true })
  hashtags?: string[];

  @IsOptional()
  @IsString()
  @Matches(/^\/api\/v1\/community\/media\/[0-9a-f-]{36}\.(png|jpe?g|webp)$/i)
  imageUrl?: string;
}

export class UpdateCommunityPostDto {
  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(140)
  title?: string;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z0-9._-]{1,24}$/)
  symbol?: string;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(48)
  category?: string;

  @IsOptional()
  @IsIn(['BULLISH', 'BEARISH', 'NEUTRAL'])
  sentiment?: 'BULLISH' | 'BEARISH' | 'NEUTRAL';

  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().replace(/^#/, '').toLowerCase())
      : value,
  )
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(30, { each: true })
  hashtags?: string[];

  @IsOptional()
  @IsString()
  @Matches(/^\/api\/v1\/community\/media\/[0-9a-f-]{36}\.(png|jpe?g|webp)$/i)
  imageUrl?: string;
}

export class CreateCommunityCommentDto {
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  parentId?: string;
}

export class UpdateCommunityProfileDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-z0-9_]+$/)
  username?: string;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(280)
  bio?: string;
}

export class CreateCommunityReportDto {
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  reason!: string;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(1000)
  details?: string;
}

export class ReviewCommunityReportDto {
  @IsIn(['REVIEWED', 'DISMISSED'])
  status!: 'REVIEWED' | 'DISMISSED';

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(1000)
  moderatorNote?: string;
}

export class SuspendCommunityUserDto {
  @Transform(({ value }) => value === true || value === 'true')
  @IsIn([true, false])
  suspended!: boolean;

  @IsOptional()
  @Transform(({ value }) => cleanText(value))
  @IsString()
  @MaxLength(500)
  reason?: string;
}
