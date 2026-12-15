import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer/dist/mailer.service';
import User from '../../users/user.entity';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  public async sendUserWelcome(user: User): Promise<void> {
    await this.mailerService.sendMail({
      from: 'Onboarding team <mara@nest.kirov.ru>', // можно переписать дефолт из модуля
      to: user.email,
      subject: 'Welcome',
      template: './welcome', // файл с шаблоном, folder в модуле прописан, расширение не обязательно
      context: {  // все что хочешь прокинуть в шаблон
        name: user.name,
        email: user.email,
        loginUrl: "http://localhost:3000/login",
      }
    });
  }
}
