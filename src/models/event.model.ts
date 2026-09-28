import mongoose, { Types } from "mongoose";
import * as Yup from "yup";

const Schema = mongoose.Schema;

const objectIdSchema = Yup.string()
  .test("object-id", "ID tidak valid", (value) => !value || Types.ObjectId.isValid(value));

const locationDAO = Yup.object({
  region: Yup.number().integer().positive().required(),
  coordinates: Yup.array()
    .of(Yup.number().required())
    .length(2, "Koordinat harus berisi longitude dan latitude")
    .required(),
}).required();

export const eventDAO = Yup.object({
  name: Yup.string().trim().min(3).required(),
  startDate: Yup.string().required(),
  endDate: Yup.string()
    .required()
    .test("date-order", "Tanggal selesai harus setelah tanggal mulai", function (value) {
      const { startDate } = this.parent;
      return !startDate || !value || new Date(value) >= new Date(startDate);
    }),
  description: Yup.string().trim().required(),
  banner: Yup.string().trim().url().required(),
  isFeatured: Yup.boolean().required(),
  isOnline: Yup.boolean().required(),
  isPublish: Yup.boolean().default(false),
  category: objectIdSchema.required(),
  createdBy: objectIdSchema.required(),
  location: locationDAO,
});

export const eventUpdateDAO = eventDAO.omit(["createdBy"]).partial();
export type TEvent = Yup.InferType<typeof eventDAO>;

export interface Event extends Omit<TEvent, "category" | "createdBy"> {
  category: Types.ObjectId;
  createdBy: Types.ObjectId;
  slug?: string;
}

const eventSchema = new Schema<Event>(
  {
    name: {
      type: Schema.Types.String,
      required: true,
    },
    startDate: {
      type: Schema.Types.String,
      required: true,
    },
    endDate: {
      type: Schema.Types.String,
      required: true,
    },
    banner: {
      type: Schema.Types.String,
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Category",
    },
    isFeatured: {
      type: Schema.Types.Boolean,
      required: true,
    },
    isOnline: {
      type: Schema.Types.Boolean,
      required: true,
    },
    isPublish: {
      type: Schema.Types.Boolean,
      default: false,
    },
    description: {
      type: Schema.Types.String,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    slug: {
      type: Schema.Types.String,
      unique: true,
    },
    location: {
      type: {
        region: {
          type: Schema.Types.Number,
        },
        coordinates: {
          type: [Schema.Types.Number],
          default: [0, 0],
        },
      },
    },
  },
  { timestamps: true },
);

eventSchema.index({ name: "text", description: "text" });

eventSchema.pre("save", function () {
  if (!this.slug) {
    const slug = this.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    this.slug = `${slug}-${this._id.toString()}`;
  }
});

const EventModel = mongoose.model("Event", eventSchema);
export default EventModel;
