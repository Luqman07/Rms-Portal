import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
  Param,
  Patch,
  Query,
  Logger,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";
import type { Express } from "express";
import * as XLSX from "xlsx";
import { StudentService } from "./student.service";
import { CreateStudentDto } from "./dto/create-student.dto";
import { UpdateStudentDto } from "./dto/update-student.dto";
import { ListStudentsQueryDto } from "./dto/pagination.dto";
import { StatusDto } from "./dto/status.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { Roles } from "src/common/decorators/roles.decorator";
import { RolesGuard } from "src/auth/guard/roles.guard";
import { Role } from "src/common/enums/role.enum";

@UseGuards(RolesGuard)
@Controller("students")
export class StudentController {
  private logger = new Logger(StudentController.name);
  constructor(private readonly studentService: StudentService) {}

  @Get()
  @Roles(Role.SCHOOL_ADMIN, Role.SUPER_ADMIN)
  findAll(@Query() query: ListStudentsQueryDto) {
    return this.studentService.getStudentsWithOffset(query);
  }

  @Post("/add")
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentService.onBoardStudent(createStudentDto);
  }

  @Patch("/update/:id")
  update(@Param("id") id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentService.updateStudent(id, updateStudentDto);
  }

  @Patch("/status/:id")
  updateStatus(@Param("id") id: string, @Body() statusDto: StatusDto) {
    return this.studentService.updateStatus(id, statusDto);
  }

  @Get(":id")
  getStudent(@Param("id") id: string) {
    return this.studentService.getStudentById(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.studentService.removeStudentById(id);
  }

  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadFileAndPassValidation(
    @UploadedFile(
      new ParseFilePipeBuilder().build({
        fileIsRequired: true,
      }),
    )
    file?: Express.Multer.File,
  ) {
    const allowed = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    if (!file || !allowed.includes(file.mimetype)) {
      throw new BadRequestException("Only CSV, XLS or XLSX files are allowed.");
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const workbook = XLSX.read(file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const jsonData = XLSX.utils.sheet_to_json<CreateStudentDto>(worksheet);
    return this.studentService.bulkCreateStudents(jsonData);
  }
}
