import fs from "fs";
import path from "path";
import { Lesson } from "../../database/models";
import { env } from "../../config/env";

export async function getLessons() {
  const rows = await Lesson.findAll({ order: [["uploadedAt", "DESC"]] });
  return rows.map(mapLesson);
}

export async function getLesson(lessonId: string) {
  const row = await Lesson.findByPk(lessonId);
  if (!row) return null;
  return mapLesson(row);
}

function mapLesson(l: Lesson) {
  return {
    id: l.id,
    title: l.title,
    description: l.description || "",
    files: (l.files as { name: string; url: string; type: string }[]) || [],
    uploadedAt: l.uploadedAt,
    uploadedBy: l.uploadedBy,
  };
}

export async function createLessonFromUploads(data: {
  title: string;
  description?: string;
  uploadedBy: string;
  files: { originalname: string; filename: string; mimetype: string }[];
}) {
  const uploadedFiles = data.files.map((f) => ({
    name: f.originalname,
    url: `${env.publicBaseUrl}/uploads/${f.filename}`,
    type: f.mimetype,
  }));

  const lesson = await Lesson.create({
    title: data.title,
    description: data.description ?? null,
    files: uploadedFiles,
    uploadedBy: data.uploadedBy,
    uploadedAt: new Date(),
  });

  return mapLesson(lesson);
}

export async function deleteLesson(lessonId: string) {
  await Lesson.destroy({ where: { id: lessonId } });
}

export function ensureUploadDir(): void {
  const dir = path.resolve(process.cwd(), env.uploadDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
