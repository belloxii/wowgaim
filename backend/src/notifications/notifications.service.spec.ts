import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
describe('NotificationsService',()=>{
 const prisma:any={notification:{create:jest.fn(),findMany:jest.fn(),count:jest.fn(),updateMany:jest.fn(),findFirst:jest.fn()}};
 let service:NotificationsService;
 const user={userId:'recipient-1',email:'r@example.com'};
 beforeEach(()=>{jest.clearAllMocks();service=new NotificationsService(prisma);});
 it('does not create self-notifications',async()=>{await expect(service.create({recipientId:'u1',actorId:'u1',type:'FOLLOW' as any,title:'Follow',body:'followed'})).resolves.toBeNull();expect(prisma.notification.create).not.toHaveBeenCalled();});
 it('returns the inbox and unread count scoped to the user',async()=>{prisma.notification.findMany.mockResolvedValue([{id:'n1'}]);prisma.notification.count.mockResolvedValue(1);await expect(service.list(user)).resolves.toEqual({items:[{id:'n1'}],unreadCount:1});expect(prisma.notification.findMany).toHaveBeenCalledWith(expect.objectContaining({where:{recipientId:'recipient-1'}}));});
 it('marks only the recipient own notification as read',async()=>{prisma.notification.updateMany.mockResolvedValue({count:1});await expect(service.markRead(user,'n1')).resolves.toEqual({read:true});expect(prisma.notification.updateMany).toHaveBeenCalledWith(expect.objectContaining({where:{id:'n1',recipientId:'recipient-1',readAt:null}}));});
 it('does not expose another user notification',async()=>{prisma.notification.updateMany.mockResolvedValue({count:0});prisma.notification.findFirst.mockResolvedValue(null);await expect(service.markRead(user,'foreign')).rejects.toBeInstanceOf(NotFoundException);});
 it('marks all unread notifications for the current user',async()=>{prisma.notification.updateMany.mockResolvedValue({count:4});await expect(service.markAllRead(user)).resolves.toEqual({updated:4});expect(prisma.notification.updateMany).toHaveBeenCalledWith(expect.objectContaining({where:{recipientId:'recipient-1',readAt:null}}));});
});
