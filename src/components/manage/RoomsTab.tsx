import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, HomeIcon, Bed, Wallet, Plus, FileText, User, ChevronLeft, ChevronRight,
  AlertCircle, PhoneCall, Trash2, Edit3, Camera, BadgeCheck, Phone, Zap, Droplets,
  ShieldCheck, Clock, CheckCircle, X, Search, Wrench, Mail, MessageSquare, PlusCircle,
  Image as ImageIcon, MapPin, Users, Settings, Lock as LockIcon, LogOut, MoreVertical,
  MoreHorizontal, Filter, ArrowUpDown, Maximize2, Info, Layers, Construction, ArrowLeft,
  Calendar, Eye, EyeOff, Sparkles, FileClock, Shield, ShieldAlert, Ban, Download,
  MessageCircle, FileSignature, HelpCircle, UserX, UserCheck, Save, Send, Smile, Video,
  ChevronDown, RefreshCw
} from 'lucide-react';
import Messaging from '../../components/Messaging';


interface RoomsTabProps {
  roomsData: any[];
  contractsData: any[];
  listingsData: any[];
  roomFilter: string;
  setRoomFilter: (f: string) => void;
  openAddRoomModal: () => void;
  openEditRoomModal: (id: string) => void;
  handleDeleteRoom: (id: string, title: string) => void;
  setSelectedRoom: (r: any) => void;
  setShowRoomDetailModal: (v: boolean) => void;
}

export const RoomsTab = ({
  roomsData, contractsData, listingsData,
  roomFilter, setRoomFilter,
  openAddRoomModal, openEditRoomModal, handleDeleteRoom,
  setSelectedRoom, setShowRoomDetailModal
}: RoomsTabProps) => {
  const rooms = roomsData.map(r => {
    const activeContract = contractsData.find(c => c.room_id === r.id && c.status === 'active');
    let profileName = null, tenantPhone = null, tenantAvatar = null;
    let contractStart = null, contractEnd = null, contractDeposit = null;
    if (activeContract) {
      const p = Array.isArray(activeContract.profiles) ? activeContract.profiles[0] : activeContract.profiles;
      if (p) { profileName = p.full_name; tenantPhone = p.phone; tenantAvatar = p.avatar_url; }
      contractStart = activeContract.start_date;
      contractEnd   = activeContract.end_date;
      contractDeposit = activeContract.deposit;
    }
    return {
      id: r.id, title: r.title,
      price: `${Number(r.price).toLocaleString()}đ`,
      type: r.type || 'Phòng trọ',
      area: `${r.area} m²`,
      tenant: profileName, tenantPhone, tenantAvatar,
      contractStart, contractEnd, contractDeposit,
      status: r.status,
      statusLabel: r.status === 'occupied' ? 'Đang thuê' : r.status === 'repairing' ? 'Đang sửa' : r.status === 'pending' ? 'Chờ ký' : 'Trống',
      statusColor: r.status === 'occupied' ? 'bg-green-100 text-green-700' : r.status === 'repairing' ? 'bg-amber-100 text-amber-700' : r.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-orange-100 text-orange-700',
      image: r.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=400',
      note: r.note, electricity_price: r.electricity_price,
      water_price: r.water_price, service_fee: r.service_fee
    };
  });

  const filteredRooms = roomFilter === 'all' ? rooms : rooms.filter(r => r.status === roomFilter);

  return (
    <>
      <div className="flex flex-col items-center justify-center py-32 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 mt-4">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6 shadow-sm">
                    <Home className="w-12 h-12 opacity-80" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-3 font-display">Bạn chưa có phòng nào!</h3>
                  <p className="text-slate-500 max-w-md mb-8 font-medium">Chào mừng bạn đến với hệ thống quản lý. Hãy bắt đầu bằng việc tạo căn phòng đầu tiên cho khu trọ của bạn nhé.</p>
                  <button onClick={openAddRoomModal} className="bg-primary text-white font-black uppercase tracking-widest text-sm px-8 py-4 rounded-xl hover:bg-primary-hover transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-100 hover:-translate-y-1">
                    <Plus className="w-5 h-5" />
                    Thêm phòng đầu tiên
                  </button>
                </div>
    </>
  );
};
