import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Notification extends Document {
  @Prop()
  machine_id: string;

  @Prop()
  speed: number;

  @Prop()
  lat: number;

  @Prop()
  lng: number;

  @Prop()
  fuel: number;

  @Prop()
  timestamp: number;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
