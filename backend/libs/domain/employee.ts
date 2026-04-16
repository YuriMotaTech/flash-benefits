/** Minimal collaborator reference; expanded in application layer. */
export class Employee {
  constructor(
    public readonly id: string,
    public readonly companyId: string,
  ) {}
}
