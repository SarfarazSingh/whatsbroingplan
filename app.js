// CoffeeConnect Implementation Guide JavaScript

class CoffeeConnectGuide {
    constructor() {
        this.currentSection = 'overview';
        this.searchIndex = [];
        this.totalTasks = 0;
        this.completedTasks = 0;
        
        this.init();
    }
    
    init() {
        this.setupNavigation();
        this.setupSearch();
        this.setupCopyButtons();
        this.setupChecklist();
        this.setupMobileMenu();
        this.buildSearchIndex();
        this.loadProgress();
        
        // Initialize first section
        this.showSection('overview');
    }
    
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                this.showSection(section);
                this.updateActiveNav(link);
            });
        });
        
        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.section) {
                this.showSection(e.state.section, false);
            }
        });
    }
    
    showSection(sectionId, updateHistory = true) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });
        
        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionId;
            
            // Update URL and history
            if (updateHistory) {
                const url = new URL(window.location);
                url.hash = sectionId;
                history.pushState({ section: sectionId }, '', url);
            }
            
            // Update navigation
            const navLink = document.querySelector(`[data-section="${sectionId}"]`);
            if (navLink) {
                this.updateActiveNav(navLink);
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    updateActiveNav(activeLink) {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => link.classList.remove('active'));
        activeLink.classList.add('active');
    }
    
    setupSearch() {
        const searchInput = document.getElementById('search-input');
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            this.performSearch(query);
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = e.target.value.toLowerCase().trim();
                if (query) {
                    const firstResult = this.searchIndex.find(item =>
                        item.content.toLowerCase().includes(query)
                    );
                    if (firstResult) {
                        this.showSection(firstResult.section);
                        this.highlightSearchTerm(query);
                    }
                }
            }
        });
    }
    
    buildSearchIndex() {
        const sections = document.querySelectorAll('.content-section');
        
        sections.forEach(section => {
            const sectionId = section.id;
            const title = section.querySelector('h2')?.textContent || '';
            const content = section.textContent || '';
            
            this.searchIndex.push({
                section: sectionId,
                title: title,
                content: content
            });
        });
    }
    
    performSearch(query) {
        if (!query) {
            this.clearSearchHighlights();
            return;
        }
        
        const results = this.searchIndex.filter(item =>
            item.content.toLowerCase().includes(query) ||
            item.title.toLowerCase().includes(query)
        );
        
        // Highlight matching navigation items
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const section = link.getAttribute('data-section');
            const hasMatch = results.some(result => result.section === section);
            
            if (hasMatch) {
                link.style.backgroundColor = 'rgba(33, 128, 141, 0.1)';
                link.style.borderLeft = '3px solid var(--color-primary)';
            } else {
                link.style.backgroundColor = '';
                link.style.borderLeft = '';
            }
        });
    }
    
    clearSearchHighlights() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.style.backgroundColor = '';
            link.style.borderLeft = '';
        });
    }
    
    highlightSearchTerm(term) {
        // Simple highlighting - could be enhanced
        setTimeout(() => {
            const activeSection = document.querySelector('.content-section.active');
            if (activeSection) {
                const walker = document.createTreeWalker(
                    activeSection,
                    NodeFilter.SHOW_TEXT,
                    null,
                    false
                );
                
                const textNodes = [];
                let node;
                while (node = walker.nextNode()) {
                    if (node.textContent.toLowerCase().includes(term)) {
                        textNodes.push(node);
                    }
                }
                
                textNodes.forEach(textNode => {
                    const parent = textNode.parentNode;
                    if (parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE') {
                        const regex = new RegExp(`(${term})`, 'gi');
                        const highlighted = textNode.textContent.replace(regex, '<mark>$1</mark>');
                        
                        if (highlighted !== textNode.textContent) {
                            const span = document.createElement('span');
                            span.innerHTML = highlighted;
                            parent.replaceChild(span, textNode);
                        }
                    }
                });
            }
        }, 100);
    }
    
    setupCopyButtons() {
        const copyButtons = document.querySelectorAll('.copy-btn');
        
        copyButtons.forEach(button => {
            button.addEventListener('click', async (e) => {
                const codeId = button.getAttribute('data-code');
                const codeElement = document.getElementById(codeId);
                
                if (codeElement) {
                    try {
                        await navigator.clipboard.writeText(codeElement.textContent);
                        this.showCopyFeedback(button);
                    } catch (err) {
                        // Fallback for older browsers
                        this.fallbackCopy(codeElement.textContent);
                        this.showCopyFeedback(button);
                    }
                }
            });
        });
    }
    
    fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
        } catch (err) {
            console.error('Copy failed:', err);
        }
        
        document.body.removeChild(textArea);
    }
    
    showCopyFeedback(button) {
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        button.style.backgroundColor = 'var(--color-success)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = '';
        }, 2000);
    }
    
    setupChecklist() {
        const checkboxes = document.querySelectorAll('.checklist-checkbox');
        this.totalTasks = checkboxes.length;
        
        checkboxes.forEach((checkbox, index) => {
            // Load saved state
            const saved = localStorage.getItem(`checklist_${index}`);
            if (saved === 'true') {
                checkbox.checked = true;
            }
            
            checkbox.addEventListener('change', (e) => {
                // Save state
                localStorage.setItem(`checklist_${index}`, e.target.checked);
                this.updateProgress();
                
                // Add animation
                const item = e.target.closest('.checklist-item');
                if (e.target.checked) {
                    item.style.transform = 'scale(1.02)';
                    setTimeout(() => {
                        item.style.transform = '';
                    }, 150);
                }
            });
        });
        
        this.updateProgress();
    }
    
    updateProgress() {
        const checkboxes = document.querySelectorAll('.checklist-checkbox');
        this.completedTasks = Array.from(checkboxes).filter(cb => cb.checked).length;
        
        const progressFill = document.querySelector('.progress-fill');
        const completedSpan = document.getElementById('completed-tasks');
        const totalSpan = document.getElementById('total-tasks');
        
        if (progressFill && completedSpan && totalSpan) {
            const percentage = (this.completedTasks / this.totalTasks) * 100;
            progressFill.style.width = `${percentage}%`;
            completedSpan.textContent = this.completedTasks;
            totalSpan.textContent = this.totalTasks;
        }
    }
    
    loadProgress() {
        // Load progress from localStorage on page load
        setTimeout(() => {
            this.updateProgress();
        }, 100);
    }
    
    setupMobileMenu() {
        // Create mobile menu toggle if needed
        if (window.innerWidth <= 1024) {
            this.createMobileMenuToggle();
        }
        
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 1024) {
                this.createMobileMenuToggle();
            } else {
                this.removeMobileMenuToggle();
            }
        });
    }
    
    createMobileMenuToggle() {
        if (document.querySelector('.mobile-menu-toggle')) return;
        
        const toggle = document.createElement('button');
        toggle.className = 'mobile-menu-toggle';
        toggle.innerHTML = '☰';
        toggle.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 1000;
            background: var(--color-primary);
            color: white;
            border: none;
            padding: 12px;
            border-radius: 8px;
            font-size: 18px;
            cursor: pointer;
            box-shadow: var(--shadow-md);
        `;
        
        toggle.addEventListener('click', () => {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('open');
        });
        
        document.body.appendChild(toggle);
        
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            const sidebar = document.querySelector('.sidebar');
            if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }
    
    removeMobileMenuToggle() {
        const toggle = document.querySelector('.mobile-menu-toggle');
        if (toggle) {
            toggle.remove();
        }
        
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.remove('open');
        }
    }
    
    // Utility method for smooth scrolling to elements
    scrollToElement(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
    
    // Method to export checklist progress
    exportProgress() {
        const checkboxes = document.querySelectorAll('.checklist-checkbox');
        const progress = {};
        
        checkboxes.forEach((checkbox, index) => {
            const label = checkbox.nextElementSibling?.textContent || `Task ${index + 1}`;
            progress[label] = checkbox.checked;
        });
        
        return {
            completed: this.completedTasks,
            total: this.totalTasks,
            percentage: Math.round((this.completedTasks / this.totalTasks) * 100),
            tasks: progress,
            exported: new Date().toISOString()
        };
    }
    
    // Method to import checklist progress
    importProgress(progressData) {
        if (!progressData || !progressData.tasks) return;
        
        const checkboxes = document.querySelectorAll('.checklist-checkbox');
        
        checkboxes.forEach((checkbox, index) => {
            const label = checkbox.nextElementSibling?.textContent || `Task ${index + 1}`;
            if (progressData.tasks[label] !== undefined) {
                checkbox.checked = progressData.tasks[label];
                localStorage.setItem(`checklist_${index}`, checkbox.checked);
            }
        });
        
        this.updateProgress();
    }
}

// Enhanced code syntax highlighting
function enhanceCodeBlocks() {
    const codeBlocks = document.querySelectorAll('pre code');
    
    codeBlocks.forEach(block => {
        // Add line numbers
        const lines = block.textContent.split('\n');
        if (lines.length > 3) { // Only add line numbers for longer code blocks
            block.style.counterReset = 'line';
            block.style.paddingLeft = '3em';
            
            const lineNumberStyle = `
                pre code {
                    counter-increment: line;
                }
                pre code::before {
                    content: counter(line);
                    position: absolute;
                    left: 1em;
                    color: #666;
                    font-size: 0.8em;
                }
            `;
            
            if (!document.querySelector('#line-number-style')) {
                const style = document.createElement('style');
                style.id = 'line-number-style';
                style.textContent = lineNumberStyle;
                document.head.appendChild(style);
            }
        }
    });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the main guide functionality
    window.coffeeConnectGuide = new CoffeeConnectGuide();
    
    // Enhanced code highlighting
    enhanceCodeBlocks();
    
    // Handle initial hash in URL
    if (window.location.hash) {
        const section = window.location.hash.substring(1);
        window.coffeeConnectGuide.showSection(section);
    }
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K for search focus
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('search-input').focus();
        }
        
        // Escape to clear search
        if (e.key === 'Escape') {
            const searchInput = document.getElementById('search-input');
            if (document.activeElement === searchInput) {
                searchInput.value = '';
                searchInput.blur();
                window.coffeeConnectGuide.clearSearchHighlights();
            }
        }
    });
    
    // Add smooth loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.3s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Export functionality for potential future use
window.CoffeeConnectGuide = CoffeeConnectGuide;