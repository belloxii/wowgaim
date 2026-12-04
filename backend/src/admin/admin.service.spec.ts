import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  const prisma: any = {
    user: { findUnique: jest.fn(), update: jest.fn() },
    game: { findUnique: jest.fn(), update: jest.fn() },
    session: { updateMany: jest.fn() },
    contentReport: { findUnique: jest.fn(), update: jest.fn() },
    auditEvent: { create: jest.fn(), findMany: jest.fn() },
  };
  const live = { disconnectUser: jest.fn(), disconnectGame: jest.fn() };
  let service: AdminService;
  beforeEach(() => {
    jest.clearAllMocks();
    service = new AdminService(prisma, live as any);
    prisma.auditEvent.create.mockResolvedValue({ id: 'audit-1' });
  });

  it('rejects suspension of the acting administrator', async () => {
    await expect(service.suspendUser({ userId: 'admin-1', email: 'a@b.co' }, 'admin-1', 'abuse'))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('suspends a regular user and revokes active refresh sessions', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: 'USER' });
    prisma.user.update.mockResolvedValue({});
    prisma.session.updateMany.mockResolvedValue({ count: 2 });
    const result = await service.suspendUser({ userId: 'admin-1', email: 'a@b.co' }, 'user-1', 'policy violation');
    expect(result).toEqual({ suspended: true });
    expect(live.disconnectUser).toHaveBeenCalledWith('user-1');
    expect(prisma.session.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: 'user-1', revokedAt: null },
    }));
    expect(prisma.auditEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'USER_SUSPENDED', targetId: 'user-1' }),
    }));
  });

  it('does not allow suspension of another administrator', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'admin-2', role: 'ADMIN' });
    await expect(service.suspendUser({ userId: 'admin-1', email: 'a@b.co' }, 'admin-2', 'policy violation'))
      .rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns not found for an unknown report', async () => {
    prisma.contentReport.findUnique.mockResolvedValue(null);
    await expect(service.reviewReport({ userId: 'admin-1', email: 'a@b.co' }, 'missing', 'RESOLVED'))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('records report status transitions in the audit log', async () => {
    prisma.contentReport.findUnique.mockResolvedValue({ id: 'report-1', status: 'OPEN' });
    prisma.contentReport.update.mockResolvedValue({ id: 'report-1', status: 'RESOLVED' });
    await service.reviewReport({ userId: 'admin-1', email: 'a@b.co' }, 'report-1', 'RESOLVED');
    expect(prisma.auditEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'REPORT_STATUS_CHANGED', targetId: 'report-1' }),
    }));
  });
});
