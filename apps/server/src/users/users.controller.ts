import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';
import { AllUsersQueryDto, UsersQueryDto } from './dto/users-query.dto';
import { UsersService } from './services/users.service';

@ApiTags('Users')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Get('me')
	@ApiOperation({ summary: 'Get current user' })
	async me(@Session() session: UserSession) {
		return this.usersService.me(session.user.id);
	}

	@Get()
	@ApiOperation({ summary: 'Get users with pagination' })
	@RequirePermissions(PERMISSIONS.USERS_VIEW)
	async getUsers(@Query() query: UsersQueryDto) {
		return this.usersService.getUsers(query);
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all active users' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllUsers(
		@Query() query: AllUsersQueryDto,
		@Session() session: UserSession
	) {
		return this.usersService.getAllUsers(query, session.user.id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new user' })
	@RequirePermissions(PERMISSIONS.USERS_CREATE)
	async createUser(@Body() createUserDto: CreateUserDto) {
		return this.usersService.createUser(createUserDto);
	}

	@Patch(':userId')
	@ApiOperation({ summary: 'Update a user' })
	@RequirePermissions(PERMISSIONS.USERS_UPDATE)
	async updateUser(
		@Param('userId') userId: string,
		@Body() updateUserDto: UpdateUserDto
	) {
		return this.usersService.updateUser(userId, updateUserDto);
	}

	@Patch(':userId/toggle-status')
	@ApiOperation({ summary: 'Toggle user status (activate/deactivate)' })
	@RequirePermissions(PERMISSIONS.USERS_TOGGLE_STATUS)
	async toggleUserStatus(@Param('userId') userId: string) {
		return this.usersService.toggleUserStatus(userId);
	}
}
