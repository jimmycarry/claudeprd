import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SessionDocument = HydratedDocument<Session>;

@Schema({ timestamps: true, collection: 'sessions' })
export class Session {
    @Prop({ required: true, unique: true, index: true })
    sessionId: string;

    @Prop({ required: true })
    name: string;

    @Prop({ type: Date, default: Date.now })
    createdAt: Date;

    @Prop({ type: Date, default: Date.now })
    lastMessageAt: Date;
}

export const SessionSchema = SchemaFactory.createForClass(Session);
