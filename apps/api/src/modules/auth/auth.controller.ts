import { Controller, Post, Body, Get, Headers } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('webhook')
  handleWebhook(@Body() body: any, @Headers() headers: any) {
    return this.authService.handleClerkWebhook(body, headers);
  }

  @Get('me')
  getMe(@Headers('authorization') auth: string) {
    return this.authService.verifyAndGetUser(auth);
  }
}
