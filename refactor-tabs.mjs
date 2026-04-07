import fs from 'fs';

let content = fs.readFileSync('src/pages/ManagePage.tsx', 'utf-8');

// 1. Remove stats, quickActions, recentListings from ManagePage.tsx
const dropLines = [
  'const stats = [',
  'const recentListings = ',
  'const quickActions = ['
];

// 2. We'll find their blocks by doing bracket matching! Wait, removing them simply by slicing is too tough using strings. Let's let them stay first, fix the UI, then I'll just use my own code to remove unused vars. Actually, we'll just let ESLint tell us.

const overviewStart = content.indexOf(`{activeTab === 'overview' && (`);
const roomsStart = content.indexOf(`{activeTab === 'rooms' && (`);

if (overviewStart > -1 && roomsStart > -1) {
  const before = content.slice(0, overviewStart);
  const after = content.slice(roomsStart);

  const importOverview = `import { OverviewTab } from '../components/manage/OverviewTab';\n`;
  let finalBefore = before;
  
  if (!finalBefore.includes('OverviewTab')) {
    finalBefore = importOverview + finalBefore;
  }

  const replacement = `{activeTab === 'overview' && (
            <OverviewTab 
              user={user} 
              roomsData={roomsData} 
              invoicesData={invoicesData} 
              listingsData={listingsData} 
              selectedYear={selectedYear} 
              setSelectedYear={setSelectedYear} 
              chartData={chartData} 
            />
          )}\n\n          `;

  let newContent = finalBefore + replacement + after;
  
  fs.writeFileSync('src/pages/ManagePage.tsx', newContent);
  console.log('Successfully replaced OverviewTab');
} else {
  console.log('Could not find markers', overviewStart, roomsStart);
}
