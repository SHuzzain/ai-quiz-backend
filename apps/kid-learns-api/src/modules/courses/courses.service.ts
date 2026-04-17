import { Course } from "../../database/models";

export async function getCourses() {
  const rows = await Course.findAll({ order: [["createdAt", "DESC"]] });
  return rows.map(mapCourse);
}

export async function getCourse(courseId: string) {
  const c = await Course.findByPk(courseId);
  if (!c) return null;
  return mapCourse(c);
}

export async function createCourse(data: {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}) {
  const c = await Course.create({
    name: data.name,
    description: data.description,
    price: data.price,
    imageUrl: data.imageUrl,
  });
  return mapCourse(c);
}

export async function updateCourse(
  courseId: string,
  data: Partial<{
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  }>,
) {
  const c = await Course.findByPk(courseId);
  if (!c) throw new Error("Course not found");
  await c.update(data);
  await c.reload();
  return mapCourse(c);
}

export async function deleteCourse(courseId: string) {
  await Course.destroy({ where: { id: courseId } });
}

function mapCourse(c: Course) {
  return {
    id: c.id,
    name: c.name,
    description: c.description,
    price: Number(c.price),
    imageUrl: c.imageUrl,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}
