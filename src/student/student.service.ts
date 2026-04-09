import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { CreateStudentDto } from "./dto/create-student.dto";
import { PrismaService } from "src/prisma/prisma.service";
import { Student, User } from "@prisma/client";
import { AuthService } from "src/auth/auth.service";
import { Role } from "src/common/enums/role.enum";
import { MailService } from "src/mail/mail.service";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { UpdateStudentDto } from "./dto/update-student.dto";
import { buildUpdate } from "src/common/utils/helper";
import { buildStudentWhere } from "src/common/utils/buildWhere";
import { getOffsetPagination } from "src/common/utils/pagination";
import { ListStudentsQueryDto } from "./dto/pagination.dto";
import { StatusDto } from "./dto/status.dto";
import { BatchEmailJob } from "src/mail/dto/send-mail.dto";

@Injectable()
export class StudentService {
  private logger = new Logger(StudentService.name);
  private readonly CHUNK_SIZE: number = 50;

  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
    private readonly mailService: MailService,
  ) {}

  async addStudentToMailQueue(
    student: Partial<Student & { user: Partial<User> }>,
  ) {
    if (!student?.user?.email) {
      this.logger.warn("Cannot send mail: student email is missing");
      throw new Error("Student email is required to send welcome mail");
    }

    const mailJob = {
      to: student.user.email,
      subject: "Welcome to the School Portal",
      body: `<p>Dear ${student.user.firstName},</p>
           <p>Your student account has been created successfully.</p>
           <p>Your admission number is: ${student.admissionNo}</p>
           <p>Best regards,<br/>School Administration</p>`,
    };

    try {
      await this.mailService.addMailtoQueue(mailJob);
      this.logger.log(
        `Enqueued welcome email for student ID ${student.id} to ${student.user.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to enqueue welcome email for student ID ${student.id}: ${(error as Error)?.message}`,
      );
    }
  }

  async reuseableCreate(
    classMap: Map<string, string>,
    dto: CreateStudentDto,
  ): Promise<Partial<Student & { user: Partial<User> }>> {
    this.logger.log(`dto received: ${JSON.stringify(dto)}`);
    const className = dto.className?.toLowerCase();
    if (!className) throw new Error("className is required");
    const classId = classMap.get(className);
    if (!classId) throw new Error(`No class mapping for "${className}"`);
    const student = await this.prisma.student.create({
      data: {
        admissionNo: dto.admissionNo,
        class: {
          connect: { id: classId }, // connect to class
        },
        user: {
          create: {
            email: dto.email,
            firstName: dto.firstName,
            lastName: dto.lastName,
            middleName: dto.middleName,
            role: Role.STUDENT,
            passwordHash: dto.password
              ? await this.authService.hashedPassword(dto.password)
              : null,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            middleName: true,
            role: true,
          },
        },
        class: {
          select: { id: true, name: true },
        },
      },
    });

    await this.addStudentToMailQueue(student);

    return student;
  }

  async reuseableCreateWithoutEmail(
    classMap: Map<string, string>,
    dto: CreateStudentDto,
  ): Promise<Partial<Student & { user: Partial<User> }>> {
    this.logger.log(`dto received (no email): ${JSON.stringify(dto)}`);
    const className = dto.className?.toLowerCase();
    if (!className) throw new Error("className is required");
    const classId = classMap.get(className);
    if (!classId) throw new Error(`No class mapping for "${className}"`);
    const student = await this.prisma.student.create({
      data: {
        admissionNo: dto.admissionNo,
        class: {
          connect: { id: classId }, // connect to class
        },
        user: {
          create: {
            email: dto.email,
            firstName: dto.firstName,
            lastName: dto.lastName,
            middleName: dto.middleName,
            role: Role.STUDENT,
            passwordHash: dto.password
              ? await this.authService.hashedPassword(dto.password)
              : null,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            middleName: true,
            role: true,
          },
        },
        class: {
          select: { id: true, name: true },
        },
      },
    });

    // No email queuing here

    return student;
  }

  async onBoardStudent(
    dto: CreateStudentDto,
  ): Promise<Partial<Student & { user: Partial<User> }>> {
    const classes = await this.prisma.class.findMany({
      select: { id: true, name: true },
    });

    // 2. Create a lookup map (key: lowercase class name, value: class ID) for quick access
    const classMap = new Map<string, string>();
    classes.forEach((c) => classMap.set(c.name.toLowerCase(), c.id));
    try {
      // const classId = classMap.get(dto.className.toLowerCase());
      const student = this.reuseableCreate(classMap, dto);
      return student;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ForbiddenException("Email already exists");
        }
      }
      throw error;
    }
  }

  async updateStudent(id: string, dto: UpdateStudentDto) {
    this.logger.log(`Updating student with id: ${id}`, dto);
    const studentFields = buildUpdate({
      admissionNo: dto.admissionNo,
      classId: dto.className ? { connect: { id: dto.className } } : undefined,
    });

    const userFields = buildUpdate({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      middleName: dto.middleName,
    });
    try {
      const student = await this.prisma.student.update({
        where: { id },
        data: {
          ...studentFields,
          ...(Object.keys(userFields).length > 0 && {
            user: { update: userFields },
          }),
        },
        include: { user: true, class: true },
      });
      return student;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ForbiddenException("Email already exists");
        }
        if (error.code === "P2025") {
          throw new ForbiddenException("Student not found");
        }
      }
      throw error;
    }
  }

  async getStudentById(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: { user: true, class: true },
    });
    if (!student) {
      // Throw a 404 error if the record is null
      throw new NotFoundException(`Student with ID "${id}" not found.`);
    }
    return student;
  }

  async removeStudentById(id: string) {
    try {
      // attempt delete directly; if no record exists Prisma throws P2025
      const student = await this.prisma.student.delete({
        where: { id },
        include: { user: true },
      });

      // remove associated user if needed
      await this.prisma.user.delete({
        where: { id: student.userId },
      });

      return student;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new ForbiddenException("Student not found");
      }
      throw error;
    }
  }

  async bulkCreateStudents(studentsData: CreateStudentDto[]): Promise<{
    totalProcessed: number;
    totalCreated: number;
    errors: { row: number; email: string; error: string }[];
  }> {
    const totalStudents = studentsData.length;
    let createdCount = 0;
    const allErrors: { row: number; email: string; error: string }[] = [];
    const successfulStudents: Partial<Student & { user: Partial<User> }>[] = [];

    this.logger.log(`Starting bulk insert of ${totalStudents} students.`);

    // 1. Setup Class Map (Optimized)
    const classes = await this.prisma.class.findMany({
      select: { id: true, name: true },
    });
    const classMap = new Map<string, string>();
    classes.forEach((c) => classMap.set(c.name.toLowerCase(), c.id));

    // 2. Process in Chunks
    for (let i = 0; i < totalStudents; i += this.CHUNK_SIZE) {
      const chunk = studentsData.slice(i, i + this.CHUNK_SIZE);

      // Create promises for this chunk
      const createPromises = chunk.map((dto) =>
        this.reuseableCreateWithoutEmail(classMap, dto), // Use version without email
      );

      // 3. Execute concurrently and wait for ALL to finish (even failures)
      const results = await Promise.allSettled(createPromises);

      results.forEach((result, index) => {
        const studentDto = chunk[index];
        const currentRowNumber = i + index + 1; // Calculate actual row number in the list

        if (result.status === "fulfilled") {
          createdCount++;
          successfulStudents.push(result.value);
        } else {
          // 4. Capture the specific error for this specific row
          const error = result.reason as PrismaClientKnownRequestError;
          const errorMessage =
            error?.code === "P2002"
              ? `${String(error.meta?.target)} has already been created`
              : "Unknown error";

          this.logger.error(
            `Row ${currentRowNumber} (${studentDto.email}) failed: ${errorMessage}`,
          );

          allErrors.push({
            row: currentRowNumber,
            email: studentDto.email,
            error: errorMessage,
          });
        }
      });
    }

    // 5. Send batch welcome emails for successful creations
    if (successfulStudents.length > 0) {
      const emailJobs = successfulStudents.map(student => ({
        to: student.user?.email!,
        subject: "Welcome to the School Portal",
        body: `<p>Dear ${student.user?.firstName},</p>
           <p>Your student account has been created successfully.</p>
           <p>Your admission number is: ${student.admissionNo}</p>
           <p>Best regards,<br/>School Administration</p>`,
      }));

      const batchJob: BatchEmailJob = { emails: emailJobs };
      await this.mailService.sendBatchEmails(batchJob);
      this.logger.log(`Queued batch email for ${successfulStudents.length} students`);
    }

    this.logger.log(
      `Bulk creation completed. Created: ${createdCount}, Failed: ${allErrors.length}`,
    );

    return {
      totalProcessed: totalStudents,
      totalCreated: createdCount,
      errors: allErrors, // Return the list of exactly what went wrong
    };
  }

  async onBoardStudentsBulk(
    dto: CreateStudentDto[],
  ): Promise<Partial<Student>[]> {
    const createdUsers: Partial<Student>[] = [];
    for (const studentDto of dto) {
      const student = await this.onBoardStudent(studentDto);
      createdUsers.push(student);
    }
    return createdUsers;
  }

  async getStudentsWithOffset(dto: ListStudentsQueryDto) {
    const where = buildStudentWhere(dto);
    this.logger.log(
      `Listing students with filters: ${JSON.stringify(where)}, ${JSON.stringify(dto)}`,
    );

    const { skip, take, page, limit } = getOffsetPagination(
      dto.page,
      dto.limit,
    );

    const orderBy =
      dto.sortBy === "firstName"
        ? { user: { firstName: dto.sortOrder } }
        : dto.sortBy === "lastName"
          ? { user: { lastName: dto.sortOrder } }
          : { [dto.sortBy || "createdAt"]: dto.sortOrder || "desc" };
          
    const [total, items] = await this.prisma.$transaction([
      this.prisma.student.count({ where }),
      this.prisma.student.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              middleName: true,
            },
          },
          class: {
            select: { id: true, name: true },
          },
        },
      }),
    ]);

    const pages = Math.ceil(total / limit);
    return {
      pagination: { total, page, limit, pages },
      items,
    };
  }

  async countStudents(): Promise<number> {
    return this.prisma.student.count();
  }

  async updateStatus(id: string, dto: StatusDto): Promise<Student> {
    this.logger.log(`Updating status for student ${id} to ${dto.status}`);
    return this.prisma.student.update({
      where: { id },
      data: { status: dto.status },
    });
  }
}
