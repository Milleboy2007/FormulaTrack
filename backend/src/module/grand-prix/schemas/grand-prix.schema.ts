import { Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ timestamps: true })
export class GrandPrix {
        
}

export const GrandPrixSchema = SchemaFactory.createForClass(GrandPrix)