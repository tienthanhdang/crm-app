import type { Contact, Lead, Deal, Activity } from '../types'

export const mockContacts: Contact[] = [
  { id: '1', name: 'Nguyễn Văn An', email: 'an.nguyen@techviet.vn', phone: '0901 234 567', company: 'TechViet Corp', status: 'active', role: 'CEO', city: 'Hà Nội', value: 150000000, tags: ['VIP', 'Enterprise'], last_contact: '2026-12-20', created_at: '2026-01-01' },
  { id: '2', name: 'Trần Thị Bình', email: 'binh.tran@startup.vn', phone: '0912 345 678', company: 'StartupVN', status: 'active', role: 'CTO', city: 'TP.HCM', value: 75000000, tags: ['Tech'], last_contact: '2026-12-18', created_at: '2026-01-15' },
  { id: '3', name: 'Lê Minh Châu', email: 'chau.le@retail.vn', phone: '0923 456 789', company: 'Retail Plus', status: 'inactive', role: 'Manager', city: 'Đà Nẵng', value: 45000000, tags: ['Retail'], last_contact: '2026-11-30', created_at: '2026-02-01' },
  { id: '4', name: 'Phạm Quốc Dũng', email: 'dung.pham@finance.vn', phone: '0934 567 890', company: 'FinanceGroup', status: 'active', role: 'Director', city: 'Hà Nội', value: 220000000, tags: ['VIP', 'Finance'], last_contact: '2026-12-22', created_at: '2026-02-15' },
  { id: '5', name: 'Hoàng Thị Em', email: 'em.hoang@edu.vn', phone: '0945 678 901', company: 'EduTech VN', status: 'active', role: 'Head of Sales', city: 'Cần Thơ', value: 60000000, tags: ['Education'], last_contact: '2026-12-15', created_at: '2026-03-01' },
  { id: '6', name: 'Vũ Thanh Phong', email: 'phong.vu@logistics.vn', phone: '0956 789 012', company: 'LogiViet', status: 'active', role: 'COO', city: 'Hải Phòng', value: 95000000, tags: ['Logistics'], last_contact: '2026-12-19', created_at: '2026-03-15' },
  { id: '7', name: 'Đinh Thị Giang', email: 'giang.dinh@health.vn', phone: '0967 890 123', company: 'HealthCare Plus', status: 'inactive', role: 'CEO', city: 'TP.HCM', value: 130000000, tags: ['Healthcare', 'VIP'], last_contact: '2026-12-05', created_at: '2026-04-01' },
  { id: '8', name: 'Bùi Văn Hải', email: 'hai.bui@construction.vn', phone: '0978 901 234', company: 'BuildViet Corp', status: 'active', role: 'Director', city: 'Hà Nội', value: 180000000, tags: ['Construction'], last_contact: '2026-12-21', created_at: '2026-04-15' },
  { id: '9', name: 'Ngô Thị Iris', email: 'iris.ngo@fashion.vn', phone: '0989 012 345', company: 'Fashion House', status: 'active', role: 'CMO', city: 'TP.HCM', value: 55000000, tags: ['Fashion'], last_contact: '2026-12-16', created_at: '2026-05-01' },
  { id: '10', name: 'Dương Minh Khoa', email: 'khoa.duong@food.vn', phone: '0990 123 456', company: 'FoodTech VN', status: 'active', role: 'CEO', city: 'TP.HCM', value: 85000000, tags: ['FoodTech'], last_contact: '2026-12-23', created_at: '2026-05-15' },
  { id: '11', name: 'Trương Văn Long', email: 'long.truong@media.vn', phone: '0901 111 222', company: 'MediaGroup VN', status: 'active', role: 'Managing Dir.', city: 'Hà Nội', value: 110000000, tags: ['Media'], last_contact: '2026-12-20', created_at: '2026-06-01' },
  { id: '12', name: 'Lý Thị Mai', email: 'mai.ly@travel.vn', phone: '0912 222 333', company: 'TravelViet', status: 'active', role: 'Sales Director', city: 'Đà Nẵng', value: 42000000, tags: ['Travel'], last_contact: '2026-12-17', created_at: '2026-06-15' },
]

export const mockLeads: Lead[] = [
  { id: '1', name: 'Trương Văn Long', company: 'MediaGroup VN', email: 'long.truong@media.vn', phone: '0901111222', source: 'Website', status: 'new', value: 80000000, assignee: 'Minh Tuấn', created_at: '2026-12-20' },
  { id: '2', name: 'Lý Thị Mai', company: 'TravelViet', email: 'mai.ly@travel.vn', phone: '0912222333', source: 'Referral', status: 'contacted', value: 45000000, assignee: 'Thu Hà', created_at: '2026-12-18' },
  { id: '3', name: 'Hồ Văn Nam', company: 'AgriTech VN', email: 'nam.ho@agri.vn', phone: '0923333444', source: 'LinkedIn', status: 'qualified', value: 120000000, assignee: 'Minh Tuấn', created_at: '2026-12-15' },
  { id: '4', name: 'Châu Thị Oanh', company: 'BioScience Lab', email: 'oanh.chau@bio.vn', phone: '0934444555', source: 'Cold Call', status: 'new', value: 200000000, assignee: 'Thu Hà', created_at: '2026-12-22' },
  { id: '5', name: 'Trần Quang Phát', company: 'SmartHome VN', email: 'phat.tran@smarthome.vn', phone: '0945555666', source: 'Facebook', status: 'lost', value: 35000000, assignee: 'Hùng Anh', created_at: '2026-12-01' },
  { id: '6', name: 'Nguyễn Thị Quyên', company: 'InsureTech', email: 'quyen.ng@insure.vn', phone: '0956666777', source: 'Website', status: 'qualified', value: 160000000, assignee: 'Hùng Anh', created_at: '2026-12-10' },
  { id: '7', name: 'Vũ Đình Rạng', company: 'CleanEnergy VN', email: 'rang.vu@clean.vn', phone: '0967777888', source: 'Event', status: 'contacted', value: 500000000, assignee: 'Minh Tuấn', created_at: '2026-12-08' },
  { id: '8', name: 'Đinh Thị Sang', company: 'PropTech VN', email: 'sang.dinh@prop.vn', phone: '0978888999', source: 'Referral', status: 'new', value: 90000000, assignee: 'Thu Hà', created_at: '2026-12-23' },
  { id: '9', name: 'Bùi Quang Thắng', company: 'CyberSec VN', email: 'thang.bui@cyber.vn', phone: '0989999000', source: 'LinkedIn', status: 'contacted', value: 280000000, assignee: 'Hùng Anh', created_at: '2026-12-12' },
  { id: '10', name: 'Cao Thị Uyên', company: 'FinPay Corp', email: 'uyen.cao@finpay.vn', phone: '0990000111', source: 'Website', status: 'qualified', value: 320000000, assignee: 'Minh Tuấn', created_at: '2026-12-05' },
]

export const mockDeals: Deal[] = [
  { id: '1', title: 'CRM Enterprise Package', company: 'TechViet Corp', value: 150000000, stage: 'proposal', close_date: '2027-01-15', contact: 'Nguyễn Văn An', probability: 60, assignee: 'Minh Tuấn', created_at: '2026-11-01' },
  { id: '2', title: 'Digital Transform Bundle', company: 'FinanceGroup', value: 220000000, stage: 'negotiation', close_date: '2027-01-30', contact: 'Phạm Quốc Dũng', probability: 80, assignee: 'Thu Hà', created_at: '2026-11-05' },
  { id: '3', title: 'SaaS Subscription 1 năm', company: 'StartupVN', value: 75000000, stage: 'qualified', close_date: '2027-02-15', contact: 'Trần Thị Bình', probability: 40, assignee: 'Hùng Anh', created_at: '2026-11-10' },
  { id: '4', title: 'Logistics Management System', company: 'LogiViet', value: 350000000, stage: 'won', close_date: '2026-12-15', contact: 'Vũ Thanh Phong', probability: 100, assignee: 'Minh Tuấn', created_at: '2026-10-01' },
  { id: '5', title: 'Healthcare Data Platform', company: 'HealthCare Plus', value: 480000000, stage: 'prospect', close_date: '2027-03-01', contact: 'Đinh Thị Giang', probability: 20, assignee: 'Thu Hà', created_at: '2026-11-15' },
  { id: '6', title: 'ERP Integration Project', company: 'BuildViet Corp', value: 280000000, stage: 'proposal', close_date: '2027-01-20', contact: 'Bùi Văn Hải', probability: 55, assignee: 'Hùng Anh', created_at: '2026-11-20' },
  { id: '7', title: 'E-commerce Platform', company: 'Fashion House', value: 95000000, stage: 'qualified', close_date: '2027-02-28', contact: 'Ngô Thị Iris', probability: 45, assignee: 'Minh Tuấn', created_at: '2026-11-25' },
  { id: '8', title: 'FoodTech Cloud Solution', company: 'FoodTech VN', value: 130000000, stage: 'negotiation', close_date: '2027-01-10', contact: 'Dương Minh Khoa', probability: 75, assignee: 'Thu Hà', created_at: '2026-11-28' },
  { id: '9', title: 'Education LMS Platform', company: 'EduTech VN', value: 180000000, stage: 'won', close_date: '2026-12-20', contact: 'Hoàng Thị Em', probability: 100, assignee: 'Hùng Anh', created_at: '2026-10-15' },
  { id: '10', title: 'Retail Analytics Suite', company: 'Retail Plus', value: 65000000, stage: 'lost', close_date: '2026-12-10', contact: 'Lê Minh Châu', probability: 0, assignee: 'Minh Tuấn', created_at: '2026-10-20' },
  { id: '11', title: 'Smart Energy Dashboard', company: 'CleanEnergy VN', value: 500000000, stage: 'prospect', close_date: '2027-04-01', contact: 'Vũ Đình Rạng', probability: 15, assignee: 'Thu Hà', created_at: '2026-12-01' },
  { id: '12', title: 'Media Management System', company: 'MediaGroup VN', value: 85000000, stage: 'qualified', close_date: '2027-02-10', contact: 'Trương Văn Long', probability: 50, assignee: 'Hùng Anh', created_at: '2026-12-05' },
  { id: '13', title: 'FinPay Analytics Module', company: 'FinPay Corp', value: 320000000, stage: 'proposal', close_date: '2027-01-25', contact: 'Cao Thị Uyên', probability: 65, assignee: 'Minh Tuấn', created_at: '2026-12-08' },
]

export const mockActivities: Activity[] = [
  { id: '1', type: 'call', title: 'Gọi tư vấn sản phẩm', contact: 'Nguyễn Văn An', company: 'TechViet Corp', date: '2026-12-25', time: '10:00', status: 'completed', notes: 'KH quan tâm gói Enterprise, cần demo thêm', created_at: '2026-12-25' },
  { id: '2', type: 'email', title: 'Gửi báo giá Q1/2027', contact: 'Phạm Quốc Dũng', company: 'FinanceGroup', date: '2026-12-25', time: '14:30', status: 'completed', notes: 'Báo giá đã gửi và xác nhận nhận', created_at: '2026-12-25' },
  { id: '3', type: 'meeting', title: 'Demo sản phẩm Online', contact: 'Trần Thị Bình', company: 'StartupVN', date: '2026-12-26', time: '09:00', status: 'upcoming', notes: 'Demo CRM module + API integration', created_at: '2026-12-25' },
  { id: '4', type: 'task', title: 'Chuẩn bị proposal Q1', contact: 'Bùi Văn Hải', company: 'BuildViet Corp', date: '2026-12-26', time: '16:00', status: 'upcoming', notes: 'Proposal 15 trang cho gói ERP', created_at: '2026-12-25' },
  { id: '5', type: 'call', title: 'Follow-up sau demo', contact: 'Vũ Thanh Phong', company: 'LogiViet', date: '2026-12-23', time: '11:00', status: 'completed', notes: 'KH hài lòng, chuẩn bị ký hợp đồng', created_at: '2026-12-23' },
  { id: '6', type: 'email', title: 'Gửi case study Healthcare', contact: 'Đinh Thị Giang', company: 'HealthCare Plus', date: '2026-12-22', time: '10:30', status: 'completed', notes: '3 case study gửi kèm video demo', created_at: '2026-12-22' },
  { id: '7', type: 'meeting', title: 'Họp đánh giá Q4', contact: 'Dương Minh Khoa', company: 'FoodTech VN', date: '2026-12-27', time: '14:00', status: 'upcoming', notes: 'Review kết quả pilot 3 tháng', created_at: '2026-12-25' },
  { id: '8', type: 'task', title: 'Cập nhật thông tin KH', contact: 'Hoàng Thị Em', company: 'EduTech VN', date: '2026-12-24', time: '09:00', status: 'completed', notes: 'Update contact info và deal stage', created_at: '2026-12-24' },
  { id: '9', type: 'call', title: 'Cold call prospect mới', contact: 'Trương Văn Long', company: 'MediaGroup VN', date: '2026-12-28', time: '10:00', status: 'upcoming', notes: 'Giới thiệu giải pháp quản lý media', created_at: '2026-12-25' },
  { id: '10', type: 'meeting', title: 'Thương lượng hợp đồng', contact: 'Phạm Quốc Dũng', company: 'FinanceGroup', date: '2026-12-29', time: '15:00', status: 'upcoming', notes: 'Final negotiation, cần approval từ sếp', created_at: '2026-12-25' },
  { id: '11', type: 'email', title: 'Gửi onboarding guide', contact: 'Vũ Đình Rạng', company: 'CleanEnergy VN', date: '2026-12-21', time: '08:30', status: 'completed', notes: 'Tài liệu onboarding 50 trang', created_at: '2026-12-21' },
  { id: '12', type: 'task', title: 'Phân tích competitor', contact: 'Cao Thị Uyên', company: 'FinPay Corp', date: '2026-12-30', time: '10:00', status: 'upcoming', notes: 'Phân tích 5 đối thủ cạnh tranh', created_at: '2026-12-25' },
]

export const monthlyData = [
  { month: 'T1', revenue: 820, leads: 45, deals: 8, target: 900 },
  { month: 'T2', revenue: 950, leads: 52, deals: 11, target: 900 },
  { month: 'T3', revenue: 760, leads: 38, deals: 7, target: 950 },
  { month: 'T4', revenue: 1100, leads: 61, deals: 14, target: 1000 },
  { month: 'T5', revenue: 980, leads: 55, deals: 12, target: 1000 },
  { month: 'T6', revenue: 1250, leads: 70, deals: 16, target: 1050 },
  { month: 'T7', revenue: 1180, leads: 65, deals: 15, target: 1100 },
  { month: 'T8', revenue: 1350, leads: 75, deals: 18, target: 1150 },
  { month: 'T9', revenue: 1420, leads: 80, deals: 20, target: 1200 },
  { month: 'T10', revenue: 1280, leads: 68, deals: 17, target: 1250 },
  { month: 'T11', revenue: 1550, leads: 88, deals: 22, target: 1300 },
  { month: 'T12', revenue: 1680, leads: 95, deals: 25, target: 1400 },
]

export const leadSources = [
  { source: 'Website', count: 42, color: '#3b82f6' },
  { source: 'Referral', count: 28, color: '#10b981' },
  { source: 'LinkedIn', count: 20, color: '#8b5cf6' },
  { source: 'Cold Call', count: 15, color: '#f59e0b' },
  { source: 'Facebook', count: 18, color: '#ef4444' },
  { source: 'Event', count: 12, color: '#06b6d4' },
]
