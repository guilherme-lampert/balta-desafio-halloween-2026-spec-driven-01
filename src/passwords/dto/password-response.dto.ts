export class PasswordResponseDto {
  constructor(
    readonly id: string,
    readonly password: string,
    readonly createdAt: string,
  ) {}
}
