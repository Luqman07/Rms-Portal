import { Prisma } from "@prisma/client";
import { ListStudentsQueryDto } from "src/student/dto/pagination.dto";

export function buildStudentWhere(dto: ListStudentsQueryDto) {
  const where: Prisma.StudentWhereInput = {};

  if (dto.class) {
    where.class = {
      is: {
        name: dto.class,
      },
    };
  }

  if (dto.status) {
    where.status = dto.status;
  }

  if (dto.minCreated || dto.maxCreated) {
    const createdAtFilter: Prisma.DateTimeFilter = {};
    if (dto.minCreated) createdAtFilter.gte = new Date(dto.minCreated);
    if (dto.maxCreated) createdAtFilter.lte = new Date(dto.maxCreated);
    where.createdAt = createdAtFilter;
  }

  // Full-text-ish search across multiple fields (Prisma variant
  if (dto.q) {
    const q = dto.q.trim();
    where.OR = [
      { admissionNo: { contains: q, mode: "insensitive" } },
      { user: { email: { contains: q, mode: "insensitive" } } },
      { user: { firstName: { contains: q, mode: "insensitive" } } },
      { user: { lastName: { contains: q, mode: "insensitive" } } },
      { user: { middleName: { contains: q, mode: "insensitive" } } },
    ];
  }

  return where;
}
