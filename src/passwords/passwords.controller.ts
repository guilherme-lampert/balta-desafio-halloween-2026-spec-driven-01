import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { CreatePasswordDto } from './dto/create-password.dto.js';
import { PasswordResponseDto } from './dto/password-response.dto.js';
import { PasswordsService } from './passwords.service.js';

@Controller('passwords')
export class PasswordsController {
  constructor(private readonly passwordsService: PasswordsService) {}

  @Post()
  create(@Body() dto: CreatePasswordDto): Promise<PasswordResponseDto> {
    return this.passwordsService.create(dto.length);
  }

  @Get(':id')
  findById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<PasswordResponseDto> {
    return this.passwordsService.findById(id);
  }
}
