import fs from 'fs';
import path from 'path';

const MANAGE_FILE = 'src/pages/ManagePage.tsx';
let content = fs.readFileSync(MANAGE_FILE, 'utf-8');

const tabs = [
  { name: 'rooms', next: 'tenants', comp: 'RoomsTab' },
  { name: 'tenants', next: 'invoices', comp: 'TenantsTab' },
  { name: 'invoices', next: 'listings', comp: 'InvoicesTab' },
  { name: 'listings', next: 'contracts', comp: 'ListingsTab' },
  { name: 'contracts', next: 'support', comp: 'ContractsTab' },
  { name: 'support', next: 'messages', comp: 'SupportTab' },
  { name: 'messages', next: 'account', comp: 'MessagesTab' },
  { name: 'account', next: 'overview', comp: 'AccountTab' }, // Wait, after account is the ending
];

let currentIndex = 0;

for (let i=0; i<tabs.length; i++) {
  const tab = tabs[i];
  
  let marker = `{activeTab === '${tab.name}' && (`;
  if(tab.name === 'account') marker = `{activeTab === 'account' && (() => {`;
  
  let nextMarker = null;
  if (tab.next) {
    nextMarker = `{activeTab === '${tab.next}' && (`;
    if(tab.next === 'account') nextMarker = `{activeTab === 'account' && (() => {`;
    if(tab.next === 'overview') {
       // After account is the "not matched" block
       nextMarker = `{activeTab !== 'overview' && activeTab !== 'rooms'`;
    }
  }

  const startIdx = content.indexOf(marker);
  const endIdx = nextMarker ? content.indexOf(nextMarker) : -1;
  
  if (startIdx > -1 && endIdx > -1) {
    let rawJSX = content.slice(startIdx, endIdx);
    
    // Create new file
    let newFileContent = `import React from 'react';\nimport { motion } from 'motion/react';\nimport { Home, HomeIcon, Bed, Wallet, Plus, FileText, User, ChevronLeft, ChevronRight, AlertCircle, PhoneCall, Trash2, Edit3, Camera, BadgeCheck, Phone, Zap, Droplets, ShieldCheck, Clock, CheckCircle, Save, X, Search, Wrench, RefreshCw, Mail, MessageSquare, PlusCircle, LayoutGrid, Construction, ArrowLeft, Image as ImageIcon, MapPin, Search as SearchIcon, Users, Settings, LockIcon, LogOut, Check, MoreVertical, CreditCard, Receipt, FileSignature, HelpCircle, UserX, UserCheck, Shield, BookOpen, Clock3, Upload, Copy, Bell, BellRing, Sparkles, AlertTriangle, ShieldAlert, Sparkles as SparklesIcon, FileIcon, UserIcon, Info, Calendar } from 'lucide-react';\nimport { Messaging } from '../components/Messaging';\nimport { InputField } from '../components/InputField';\n\nexport const ${tab.comp} = (props: any) => {\n  const { user, roomsData, contractsData, invoicesData, listingsData, supportRequestsData, tenantsData, activeTab, openAddRoomModal, handleDeleteRoom, handleUpdateRoomStatus, handleUpdateSupportRequest, profileLoading, profileForm, setProfileLoading, setProfileForm, passwordForm, setPasswordForm, showPassword, setShowPassword, passwordMsg, setPasswordMsg, passwordLoading, setPasswordLoading, handleUpdatePassword, handleSaveProfile, updateProfileField, profileSaving, setProfileSaving, profileSaveMsg, setProfileSaveMsg, supabase, handleRemoveTenant } = props;\n\n  return (\n    <>\n      ${rawJSX}\n    </>\n  );\n};\n`;
    
    fs.writeFileSync(`src/components/manage/${tab.comp}.tsx`, newFileContent);
    
    // Replace in ManagePage
    const replacement = `{activeTab === '${tab.name}' && (
            <${tab.comp} {...{ user, roomsData, contractsData, invoicesData, listingsData, supportRequestsData, tenantsData, activeTab, openAddRoomModal, handleDeleteRoom, handleUpdateRoomStatus, handleUpdateSupportRequest, profileLoading, profileForm, setProfileLoading, setProfileForm, passwordForm, setPasswordForm, showPassword, setShowPassword, passwordMsg, setPasswordMsg, passwordLoading, setPasswordLoading, handleUpdatePassword, handleSaveProfile, updateProfileField, profileSaving, setProfileSaving, profileSaveMsg, setProfileSaveMsg, supabase, handleRemoveTenant }} />
          )}\n\n          `;
    
    content = content.slice(0, startIdx) + replacement + content.slice(endIdx);
    
    // Add import
    const importStmt = `import { ${tab.comp} } from '../components/manage/${tab.comp}';\n`;
    if (!content.includes(importStmt)) {
      content = importStmt + content;
    }
    
    console.log(`Extracted and replaced ${tab.comp}`);
  }
}

fs.writeFileSync(MANAGE_FILE, content);
console.log('All tabs processed');
