import fs from 'fs';

let content = fs.readFileSync('src/pages/ManagePage.tsx', 'utf-8');

function findBlockEnd(src, openIdx) {
  let depth = 0, i = openIdx;
  while (i < src.length) {
    if (src[i] === '(' || src[i] === '{') depth++;
    else if (src[i] === ')' || src[i] === '}') { depth--; if (depth === 0) return i + 1; }
    i++;
  }
  return -1;
}

// ── Step 1: Add imports after the existing OverviewTab import ─────────────────
const newImports = `import { RoomsTab } from '../components/manage/RoomsTab';
import { TenantsTab } from '../components/manage/TenantsTab';
import { InvoicesTab } from '../components/manage/InvoicesTab';
import { ListingsTab } from '../components/manage/ListingsTab';
import { ContractsTab } from '../components/manage/ContractsTab';
import { SupportTab } from '../components/manage/SupportTab';
import { MessagesTab } from '../components/manage/MessagesTab';
import { AccountTab } from '../components/manage/AccountTab';
`;

if (!content.includes("import { RoomsTab }")) {
  content = content.replace(
    `import { OverviewTab } from '../components/manage/OverviewTab';`,
    `import { OverviewTab } from '../components/manage/OverviewTab';\n${newImports}`
  );
  console.log('✅ Imports added');
}

// ── Step 2: Replace rooms tab ─────────────────────────────────────────────────
const roomsStart = content.indexOf(`{activeTab === 'rooms' && (`);
if (roomsStart > -1) {
  const roomsEnd = findBlockEnd(content, roomsStart);
  const roomsReplacement = `{activeTab === 'rooms' && (
            <RoomsTab
              roomsData={roomsData}
              contractsData={contractsData}
              listingsData={listingsData}
              roomFilter={roomFilter}
              setRoomFilter={setRoomFilter}
              openAddRoomModal={openAddRoomModal}
              openEditRoomModal={openEditRoomModal}
              handleDeleteRoom={handleDeleteRoom}
              setSelectedRoom={setSelectedRoom}
              setShowRoomDetailModal={setShowRoomDetailModal}
            />
          )}`;
  content = content.slice(0, roomsStart) + roomsReplacement + content.slice(roomsEnd);
  console.log('✅ Rooms tab replaced');
}

// ── Step 3: Replace tenants tab + tenant modal ────────────────────────────────
const tenantsStart = content.indexOf(`{activeTab === 'tenants' && (`);
if (tenantsStart > -1) {
  const tenantsEnd = findBlockEnd(content, tenantsStart);
  // Also remove the tenant profile modal that follows (up to invoices tab)
  const invoicesMarker = `{activeTab === 'invoices' && (`;
  const invoicesStart2 = content.indexOf(invoicesMarker, tenantsEnd);
  // Find the actual end including the modal block
  const tenantModalEnd = invoicesStart2 > -1 ? invoicesStart2 : tenantsEnd;
  
  const tenantsReplacement = `{activeTab === 'tenants' && (
            <TenantsTab
              contractsData={contractsData}
              setActiveTab={setActiveTab}
            />
          )}\n\n          `;
  content = content.slice(0, tenantsStart) + tenantsReplacement + content.slice(tenantModalEnd);
  console.log('✅ Tenants tab replaced');
}

// ── Step 4: Replace invoices tab ──────────────────────────────────────────────
const invoicesStart = content.indexOf(`{activeTab === 'invoices' && (`);
if (invoicesStart > -1) {
  const invoicesEnd = findBlockEnd(content, invoicesStart);
  const invoicesReplacement = `{activeTab === 'invoices' && (
            <InvoicesTab invoicesData={invoicesData} />
          )}`;
  content = content.slice(0, invoicesStart) + invoicesReplacement + content.slice(invoicesEnd);
  console.log('✅ Invoices tab replaced');
}

// ── Step 5: Replace listings tab ──────────────────────────────────────────────
const listingsStart = content.indexOf(`{activeTab === 'listings' && (`);
if (listingsStart > -1) {
  const listingsEnd = findBlockEnd(content, listingsStart);
  const listingsReplacement = `{activeTab === 'listings' && (
            <ListingsTab
              listingsData={listingsData}
              setShowAddListingModal={setShowAddListingModal}
            />
          )}`;
  content = content.slice(0, listingsStart) + listingsReplacement + content.slice(listingsEnd);
  console.log('✅ Listings tab replaced');
}

// ── Step 6: Replace contracts tab ─────────────────────────────────────────────
const contractsStart = content.indexOf(`{activeTab === 'contracts' && (`);
if (contractsStart > -1) {
  const contractsEnd = findBlockEnd(content, contractsStart);
  const contractsReplacement = `{activeTab === 'contracts' && (
            <ContractsTab contractsData={contractsData} />
          )}`;
  content = content.slice(0, contractsStart) + contractsReplacement + content.slice(contractsEnd);
  console.log('✅ Contracts tab replaced');
}

// ── Step 7: Replace support tab ───────────────────────────────────────────────
const supportStart = content.indexOf(`{activeTab === 'support' && (`);
if (supportStart > -1) {
  const supportEnd = findBlockEnd(content, supportStart);
  const supportReplacement = `{activeTab === 'support' && (
            <SupportTab
              supportRequestsData={supportRequestsData}
              handleUpdateSupportRequest={handleUpdateSupportRequest}
            />
          )}`;
  content = content.slice(0, supportStart) + supportReplacement + content.slice(supportEnd);
  console.log('✅ Support tab replaced');
}

// ── Step 8: Replace messages tab ──────────────────────────────────────────────
const messagesStart = content.indexOf(`{activeTab === 'messages' && (`);
if (messagesStart > -1) {
  const messagesEnd = findBlockEnd(content, messagesStart);
  const messagesReplacement = `{activeTab === 'messages' && (
            <MessagesTab user={user} />
          )}`;
  content = content.slice(0, messagesStart) + messagesReplacement + content.slice(messagesEnd);
  console.log('✅ Messages tab replaced');
}

// ── Step 9: Replace account tab (IIFE pattern) ───────────────────────────────
const accountStart = content.indexOf(`{activeTab === 'account' && (() => {`);
const nonMatchMarker = `{activeTab !== 'overview' && activeTab !== 'rooms'`;
const nonMatchIdx = content.indexOf(nonMatchMarker);
if (accountStart > -1 && nonMatchIdx > -1) {
  const accountReplacement = `{activeTab === 'account' && (
            <AccountTab
              user={user}
              roomsData={roomsData}
              contractsData={contractsData}
              supabase={supabase}
            />
          )}\n\n          `;
  content = content.slice(0, accountStart) + accountReplacement + content.slice(nonMatchIdx);
  console.log('✅ Account tab replaced');
}

fs.writeFileSync('src/pages/ManagePage.tsx', content);
console.log('\n🎉 ManagePage.tsx updated successfully!');
