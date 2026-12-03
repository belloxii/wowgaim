import { BadRequestException } from '@nestjs/common';
import { SearchService } from './search.service';
describe('SearchService',()=>{
 const prisma:any={user:{findMany:jest.fn()},game:{findMany:jest.fn()},community:{findMany:jest.fn()}};
 let service:SearchService;
 beforeEach(()=>{jest.clearAllMocks();service=new SearchService(prisma);prisma.user.findMany.mockResolvedValue([{id:'u1'}]);prisma.game.findMany.mockResolvedValue([{id:'g1'}]);prisma.community.findMany.mockResolvedValue([{id:'c1'}]);});
 it('searches creators, published games and communities together',async()=>{const result=await service.search('  naija  ');expect(result).toEqual({query:'naija',results:{users:[{id:'u1'}],games:[{id:'g1'}],communities:[{id:'c1'}]},total:3});expect(prisma.game.findMany).toHaveBeenCalledWith(expect.objectContaining({where:expect.objectContaining({status:'PUBLISHED'})}));});
 it('rejects search terms shorter than two characters',async()=>{await expect(service.search('a')).rejects.toBeInstanceOf(BadRequestException);expect(prisma.user.findMany).not.toHaveBeenCalled();});
 it('rejects excessively long search terms',async()=>{await expect(service.search('x'.repeat(81))).rejects.toBeInstanceOf(BadRequestException);});
});
