import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Notification } from './schemas/notification.schema';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Notification.name)
    private alertModel: Model<Notification>,
  ) {}

  async createAlert(data) {
    await this.alertModel.create(data);
  }
}
