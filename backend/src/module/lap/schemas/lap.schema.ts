import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Lap extends Document {
  @Prop({ type: Date, required: true })
  dateStart: Date;

  @Prop({ type: Number, required: true })
  sessionKey: number;

  @Prop({ type: String, required: true })
  driverKey: string;

  @Prop({ type: Number, required: false })
  circuitKey?: number; //si tu l'a pas, tu peux la get from Session.circuitKey

  @Prop({ type: Number, required: true })
  lapNumber: number;

  @Prop({ type: Number, required: false })
  lapTime?: number; // en secondes

  @Prop({ type: Number, required: true})
  stSpeed: number; //speed de l'auto à la speedtrap

  @Prop({ type: Number, required: false })
  topSpeed?:number; // km/h

  @Prop({ type: [Number], default: undefined })
  sectors?: number[]; // en secondes, 3 secteurs/tour

  @Prop({ type: Boolean, default: false })
  isPitOutLap: boolean; // le lap après un pit stop

  @Prop({ type: Boolean, default: false})
  isCleanLap: boolean // un lap sans event ou problèmes; basically un lap normal

  @Prop({ type: Number, required: false })
  intermediateSpeed1?: number; // en km/h, vitesse à laquelle un driver sort du secteur 1 (y en à pas pour secteur 3)

  @Prop({ type: Number, required: false })
  intermediateSpeed2?: number; // en km/h, vitesse à laquelle un driver sort du secteur 2 (y en à pas pour secteur 3)

  @Prop({ type: String }) // SOFT, MEDIUM, HARD... (liste ouverte côté API, donc String et pas enum), vient de stints
  tyreCompound?: string;

  @Prop({ type: Number }) // tours déjà faits par ce train de pneus au début du tour, dérivé des stints (à confirmer)
  tyreAge?: number;
}

export const LapSchema = SchemaFactory.createForClass(Lap);

LapSchema.index({ sessionKey: 1, driverKey: 1, lapNumber: 1 }, { unique: true }); // check par session, par driver pour un lap
LapSchema.index({ circuitKey: 1, driverKey: 1 }); // par circuit, par driver