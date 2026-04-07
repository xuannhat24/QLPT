import fs from 'fs';

// Read the ORIGINAL ManagePage before our update-manage-page script changed it
// Since update-manage-page already ran, we need the tenant modal from the ORIGINAL positions
// From find-blocks output: tenants block = 41388-47811 in the updated file
// Let's read from it carefully

const origContent = fs.readFileSync('src/pages/ManagePage.tsx', 'utf-8');

// The tenants block was replaced. Let's look at the pre-update file
// The tenant MODAL was between:
//   - end of tenants block (chars 47811 in orig)
//   - start of invoices block (chars 62187 in orig)
// BUT after update-manage-page ran, tenants + modal were replaced, and invoices through account were also replaced
// So TenantsTab.tsx has duplicated everything. We need to rebuild it.

// Find tenant modal content in the ORIGINAL file - it starts with "Tenant Profile Modal" comment
// Let's use git to get original content
import { execSync } from 'child_process';

const origManage = execSync('git show HEAD:src/pages/ManagePage.tsx').toString();

function findBlockEnd(src, openIdx) {
  let depth = 0, i = openIdx;
  while (i < src.length) {
    if (src[i] === '(' || src[i] === '{') depth++;
    else if (src[i] === ')' || src[i] === '}') { depth--; if (depth === 0) return i + 1; }
    i++;
  }
  return -1;
}

// Get tenants card list block
const tenantsStart = origManage.indexOf(`{activeTab === 'tenants' && (`);
const tenantsEnd   = findBlockEnd(origManage, tenantsStart);
const tenantsJSX   = origManage.slice(tenantsStart, tenantsEnd);

// Get the Tenant Profile Modal block
const modalStart = origManage.indexOf(`{/* Tenant Profile Modal */}`, tenantsEnd);
const invoicesMarker = origManage.indexOf(`{activeTab === 'invoices' && (`, tenantsEnd);
const tenantModalJSX = origManage.slice(modalStart, invoicesMarker).trim();

console.log(`Tenants JSX: ${tenantsStart}–${tenantsEnd} (${tenantsEnd - tenantsStart} chars)`);
console.log(`Modal start: ${modalStart}, Invoices start: ${invoicesMarker}`);
console.log(`Modal JSX length: ${tenantModalJSX.length}`);

const IMPORTS = `import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, HomeIcon, Bed, Wallet as WalletIcon, Plus, FileText, User, ChevronLeft, ChevronRight,
  AlertCircle, PhoneCall, Trash2, Edit3, Camera, BadgeCheck, Phone, Zap, Droplets,
  ShieldCheck, Clock, CheckCircle, X, Search, Wrench, Mail, MessageSquare, PlusCircle,
  Image as ImageIcon, MapPin, Users, Settings, Lock as LockIcon, LogOut, MoreVertical,
  MoreHorizontal, Filter, ArrowUpDown, Maximize2, Info, Layers, Construction, ArrowLeft,
  Calendar, Eye, EyeOff, Sparkles, FileClock, Shield, ShieldAlert, Ban, Download,
  MessageCircle, FileSignature, HelpCircle, UserX, UserCheck, Save, Wallet
} from 'lucide-react';
import Messaging from '../../components/Messaging';
`;

const component = `${IMPORTS}

interface TenantsTabProps {
  contractsData: any[];
  setActiveTab: (tab: string) => void;
}

export const TenantsTab = ({ contractsData, setActiveTab }: TenantsTabProps) => {
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [showTenantProfile, setShowTenantProfile] = useState(false);
  const [sendingProfileReminder, setSendingProfileReminder] = useState(false);
  const [profileReminderSent, setProfileReminderSent] = useState(false);

  const activeTenantsMap = new Map();
  contractsData.forEach(c => {
    if (c.status === 'active' && c.profiles && !activeTenantsMap.has(c.tenant_id)) {
      const p = c.profiles;
      activeTenantsMap.set(c.tenant_id, {
        id: c.tenant_id, name: p.full_name || 'Người thuê', phone: p.phone,
        avatar: p.avatar_url || \`https://ui-avatars.com/api/?name=\${encodeURIComponent(p.full_name || 'U')}&background=random\`,
        room: c.rooms?.title || 'Chưa thuê', gender: p.gender, birth_date: p.birth_date,
        permanent_address: p.permanent_address, id_card_number: p.id_card_number,
        id_card_date: p.id_card_date, id_card_place: p.id_card_place, zalo_phone: p.zalo_phone,
        bank_name: p.bank_name, bank_account_number: p.bank_account_number,
        bank_account_name: p.bank_account_name, emergency_contact_name: p.emergency_contact_name,
        emergency_contact_phone: p.emergency_contact_phone, contract_start: c.start_date,
        contract_end: c.end_date, deposit: c.deposit, contract_id: c.id
      });
    }
  });
  const tenants = Array.from(activeTenantsMap.values());

  const handleViewProfile = (tenant: any) => { setSelectedTenant(tenant); setShowTenantProfile(true); };

  const handleRequestProfileUpdate = async (tenant: any) => {
    setSendingProfileReminder(true);
    setTimeout(() => {
      setProfileReminderSent(true);
      setSendingProfileReminder(false);
      setTimeout(() => setProfileReminderSent(false), 4000);
    }, 1000);
  };

  return (
    <>
      ${tenantsJSX}
      ${tenantModalJSX}
    </>
  );
};
`;

fs.writeFileSync('src/components/manage/TenantsTab.tsx', component);
console.log('✅ TenantsTab.tsx rebuilt cleanly');
console.log('Lines:', component.split('\n').length);
