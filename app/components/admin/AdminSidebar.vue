<!--
  Desktop sidebar: dark green, 256 wide, fixed to the left edge of the screen so it never moves
  when the page scrolls. It only scrolls by itself if the nav is taller than the screen (short
  laptops), and that scroll never passes on to the page (overscroll-contain).
-->
<template>
  <aside class="fixed inset-y-0 left-0 z-30 w-sidebar-admin overflow-y-auto overscroll-contain bg-g-900 [scrollbar-width:none]">
    <AdminNavPanel />
  </aside>
</template>
