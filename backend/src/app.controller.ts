import { Controller, Get } from '@nestjs/common';

@Controller('api')
export class AppController {
  @Get('landing')
  getLanding() {
    return { message: 'Landing OK 🚀' };
  }
}
