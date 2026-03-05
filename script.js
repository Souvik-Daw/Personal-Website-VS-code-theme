// Initialize icons
lucide.createIcons();

// File structure definition
const files = [
    { name: 'about_me.md', icon: 'file-text', iconColor: '#519aba', lang: 'Markdown' },
    { name: 'experience.ts', icon: 'file-code', iconColor: '#3178c6', lang: 'TypeScript' },
    { name: 'projects.json', icon: 'file-json', iconColor: '#cbcb41', lang: 'JSON' },
    { name: 'skills.yml', icon: 'database', iconColor: '#cb3837', lang: 'YAML' },
    { name: 'education.txt', icon: 'file', iconColor: '#898a86', lang: 'Plain Text' },
    { name: 'achievements.log', icon: 'terminal', iconColor: '#4d5a5e', lang: 'Log' },
    { name: 'contact.sh', icon: 'terminal-square', iconColor: '#4d5a5e', lang: 'Shell Script' },
    { name: 'resume.pdf', icon: 'file-badge', iconColor: '#cc0000', lang: 'PDF' }
];

// State
let openTabs = [];
let activeFile = null;
let terminalHasTypedAchievements = false;
let terminalHasTypedContact = false;

// DOM Elements
const sidebarEl = document.getElementById('sidebar');
const fileExplorerEl = document.getElementById('file-explorer');
const tabsContainerEl = document.getElementById('tabs-container');
const emptyStateEl = document.getElementById('empty-state');
const statusLangEl = document.getElementById('status-lang');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const closeSidebarBtn = document.getElementById('close-sidebar');
const mobileCurrentFileEl = document.getElementById('mobile-current-file');
const toggleTerminalStatus = document.getElementById('toggle-terminal-status');
const terminalPanel = document.getElementById('terminal-panel');
const closeTerminalBtn = document.getElementById('close-terminal-btn');

// Helper to determine active classes for coloring
function getIconHtml(file, isTab = false) {
    // Lucide doesn't easily support dynamic colors via class without Tailwind specifics sometimes, 
    // but we can set inline style for the color
    return `<i data-lucide="${file.icon}" class="${isTab ? 'w-4 h-4' : 'w-4 h-4 mr-2'}" style="color: ${file.iconColor}"></i>`;
}

// 1. Render Sidebar
function renderSidebar() {
    fileExplorerEl.innerHTML = '';
    files.forEach(file => {
        const li = document.createElement('li');
        li.className = `flex items-center pl-6 pr-4 py-1 cursor-pointer hover:bg-white/5 transition-colors ${activeFile === file.name ? 'bg-vsc-selection' : ''}`;
        li.innerHTML = `
            ${getIconHtml(file)}
            <span class="truncate">${file.name}</span>
        `;
        li.onclick = () => openFile(file.name);
        fileExplorerEl.appendChild(li);
    });
    lucide.createIcons();
}

// 2. Open / Select File
function openFile(fileName) {
    const file = files.find(f => f.name === fileName);
    if (!file) return;

    // Check if tab is already open
    if (!openTabs.includes(fileName)) {
        openTabs.push(fileName);
    }

    activeFile = fileName;

    // Update UI
    renderSidebar();
    renderTabs();
    showFileContent(fileName);

    statusLangEl.textContent = file.lang;
    mobileCurrentFileEl.textContent = fileName;

    // Close mobile sidebar if open
    if (window.innerWidth < 768) {
        toggleMobileSidebar(false);
    }

    // Trigger typing effect if log or sh
    if (fileName === 'achievements.log' && !terminalHasTypedAchievements) {
        typeAchievements();
        terminalHasTypedAchievements = true;
    }
    if (fileName === 'contact.sh' && !terminalHasTypedContact) {
        typeContact();
        terminalHasTypedContact = true;
    }
}

// 3. Render Tabs
function renderTabs() {
    tabsContainerEl.innerHTML = '';

    openTabs.forEach(fileName => {
        const file = files.find(f => f.name === fileName);
        const isActive = activeFile === fileName;

        const tabEl = document.createElement('div');
        tabEl.className = `flex items-center group cursor-pointer border-r border-vsc-border px-3 py-2 min-w-[120px] max-w-[200px] transition-colors ${isActive ? 'bg-vsc-bg text-white border-t-2 border-t-vsc-accent' : 'bg-vsc-tabInactive text-vsc-textDim hover:bg-vsc-hover border-t-2 border-t-transparent'}`;
        tabEl.onclick = (e) => {
            if (e.target.closest('.close-tab')) return;
            openFile(fileName);
        };

        tabEl.innerHTML = `
            ${getIconHtml(file, true)}
            <span class="ml-2 text-xs truncate flex-1">${fileName}</span>
            <div class="ml-2 p-0.5 rounded hover:bg-vsc-hover opacity-0 group-hover:opacity-100 close-tab text-vsc-textDim hover:text-white transition-opacity ${isActive ? 'opacity-100' : ''}">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </div>
        `;

        // Setup close btn
        const closeBtn = tabEl.querySelector('.close-tab');
        closeBtn.onclick = (e) => {
            e.stopPropagation();
            closeFile(fileName);
        };

        tabsContainerEl.appendChild(tabEl);
    });

    lucide.createIcons();
}

// 4. Close File
function closeFile(fileName) {
    const index = openTabs.indexOf(fileName);
    if (index > -1) {
        openTabs.splice(index, 1);
    }

    if (openTabs.length === 0) {
        activeFile = null;
        renderSidebar();
        renderTabs();
        showFileContent(null);
        statusLangEl.textContent = 'Ready';
        mobileCurrentFileEl.textContent = 'Souvik_Portfolio';
    } else if (activeFile === fileName) {
        // Switch to the previous tab or the next one
        const newActiveIndex = index > 0 ? index - 1 : 0;
        openFile(openTabs[newActiveIndex]);
    } else {
        renderTabs();
    }
}

// 5. Show Content Map
function showFileContent(fileName) {
    // Hide all
    document.querySelectorAll('.file-content').forEach(el => {
        el.classList.add('hidden');
        el.classList.remove('opacity-100');
        el.style.display = 'none'; // Ensure layout collapse
    });

    if (!fileName) {
        emptyStateEl.classList.remove('hidden');
        return;
    }

    emptyStateEl.classList.add('hidden');

    const contentEl = document.getElementById(`content-${fileName}`);
    if (contentEl) {
        // Small delay for smooth opacity transition
        contentEl.classList.remove('hidden');
        contentEl.style.display = 'block';

        // Handle PDF special layout
        if (fileName === 'resume.pdf') {
            contentEl.style.display = 'flex';
            contentEl.style.height = '100%';
        }

        setTimeout(() => {
            contentEl.classList.add('opacity-100');
        }, 10);
    }
}

// 6. Mobile Sidebar Toggle
const sidebarBackdrop = document.getElementById('sidebar-backdrop');

function toggleMobileSidebar(open) {
    if (open) {
        sidebarEl.classList.remove('-translate-x-full');
        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove('hidden', 'pointer-events-none');
            // Trigger layout reflow
            void sidebarBackdrop.offsetWidth;
            sidebarBackdrop.classList.replace('opacity-0', 'opacity-100');
        }
    } else {
        sidebarEl.classList.add('-translate-x-full');
        if (sidebarBackdrop) {
            sidebarBackdrop.classList.replace('opacity-100', 'opacity-0');
            sidebarBackdrop.classList.add('pointer-events-none');
            setTimeout(() => {
                sidebarBackdrop.classList.add('hidden');
            }, 300);
        }
    }
}

mobileMenuBtn.addEventListener('click', () => toggleMobileSidebar(true));
closeSidebarBtn.addEventListener('click', () => toggleMobileSidebar(false));

if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', () => toggleMobileSidebar(false));
}

// 7. Fake Terminal Toggles
let isTerminalOpen = false;
toggleTerminalStatus.addEventListener('click', () => {
    isTerminalOpen = !isTerminalOpen;
    terminalPanel.style.height = isTerminalOpen ? '200px' : '0';
});
closeTerminalBtn.addEventListener('click', () => {
    isTerminalOpen = false;
    terminalPanel.style.height = '0';
});



// 9. Typing Animations
function typeText(containerId, textLines, speed = 20, callback = null) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    let lineIndex = 0;

    function typeLine() {
        if (lineIndex >= textLines.length) {
            if (callback) callback();
            return;
        }

        const lineText = textLines[lineIndex];
        const lineEl = document.createElement('div');
        lineEl.className = 'mb-1';
        container.appendChild(lineEl);

        let charIndex = 0;

        function typeChar() {
            if (charIndex < lineText.length) {
                // Check if it's HTML tag to insert at once
                if (lineText[charIndex] === '<') {
                    let endIndex = lineText.indexOf('>', charIndex);
                    if (endIndex !== -1) {
                        lineEl.innerHTML += lineText.substring(charIndex, endIndex + 1);
                        charIndex = endIndex + 1;
                        setTimeout(typeChar, speed / 2); // Tags render faster
                        return;
                    }
                }

                lineEl.innerHTML += lineText.charAt(charIndex);
                charIndex++;
                setTimeout(typeChar, speed);
            } else {
                lineIndex++;
                setTimeout(typeLine, speed * 2); // pause between lines
            }
        }
        typeChar();
    }
    typeLine();
}

function typeAchievements() {
    const logs = [
        '<span class="text-code-comment">[2023-08-15 10:00:00] INFO</span> Initialization sequence started...',
        '<span class="text-code-comment">[2023-12-01 14:30:22] SUCCESS</span> Earned <b>3x A Band Performance Rating</b> for consistent high-quality delivery.',
        '<span class="text-code-comment">[2024-03-22 09:15:45] SUCCESS</span> Received <b>6x On-the-Spot Awards</b> for proactive bug resolutions and feature enhancements.',
        '<span class="text-code-comment">[2024-07-10 16:45:10] SUCCESS</span> Gained <b>3x Team Applause Recognition</b> for cross-team collaboration and system architecture proposals.',
        '<span class="text-code-comment">[2024-07-10 16:45:12] INFO</span> Logging complete. Shutting down diagnostic process.',
        '<span class="terminal-cursor"></span>'
    ];
    typeText('terminal-achievements', logs, 15);
}

function typeContact() {
    const cmds = [
        '<span class="text-[#00ff00]">guest@portfolio</span>:<span class="text-[#007acc]">~</span>$ ./contact.sh --info',
        '',
        'Name: Souvik Daw',
        'Email: souvikdaw2000@gmail.com',
        'Phone: +91 8910901595',
        '',
        'Initializing secure connection...',
        'Establishing profile links...',
        'Done.',
        '<span class="text-[#00ff00]">guest@portfolio</span>:<span class="text-[#007acc]">~</span>$ <span class="terminal-cursor"></span>'
    ];
    typeText('terminal-contact', cmds, 20, () => {
        document.getElementById('contact-buttons').classList.remove('opacity-0');
        document.getElementById('contact-buttons').classList.add('opacity-100');
    });
}

// Initialize
renderSidebar();
// openFile('about_me.md'); // Intentionally leave it empty directly on load so empty state is shown, or user specified we should show about me first? 
// Let's open about_me.md by default
setTimeout(() => openFile('about_me.md'), 100);
