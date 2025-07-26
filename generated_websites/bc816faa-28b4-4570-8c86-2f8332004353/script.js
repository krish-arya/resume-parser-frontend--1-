
// Enhanced editing functionality with better error handling
document.addEventListener('DOMContentLoaded', function() {
    console.log('Portfolio website loaded successfully');
    
    // Navigation functionality
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section, .hero');
    
    // Smooth scrolling
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Active navigation highlighting
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
    
    // Navbar background on scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Initialize editing functionality
    initializeEditing();
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.section, .project-card, .education-card, .timeline-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Skill bars animation
    const skillBars = document.querySelectorAll('.skill-progress');
    const skillObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.width = '85%';
            }
        });
    }, { threshold: 0.5 });
    
    skillBars.forEach(bar => {
        bar.style.width = '0%';
        bar.style.transition = 'width 2s ease';
        skillObserver.observe(bar);
    });
});

// Global variables for editing
let selectedComponent = null;
let editPanel = null;
let isEditPanelOpen = false;

function initializeEditing() {
    console.log('Initializing editing functionality...');
    
    // Add editing styles
    injectEditingStyles();
    
    // Add click listeners to all editable components
    addEditingListeners();
    
    // Add global click listener to close panel
    document.addEventListener('click', handleGlobalClick);
    
    console.log('Editing functionality initialized');
}

function addEditingListeners() {
    const editableComponents = document.querySelectorAll('[data-component]');
    console.log(`Found ${editableComponents.length} editable components`);
    
    editableComponents.forEach((component, index) => {
        // Add visual indicator
        component.style.cursor = 'pointer';
        component.title = 'Click to edit this component';
        
        // Add click listener
        component.addEventListener('click', function(e) {
            e.stopPropagation();
            console.log(`Component clicked: ${component.dataset.component}`);
            selectComponent(component);
        });
        
        // Add hover effect
        component.addEventListener('mouseenter', function() {
            if (selectedComponent !== component) {
                component.classList.add('hover-editable');
            }
        });
        
        component.addEventListener('mouseleave', function() {
            component.classList.remove('hover-editable');
        });
    });
}

function handleGlobalClick(e) {
    // Don't close if clicking inside the edit panel
    if (editPanel && editPanel.contains(e.target)) {
        return;
    }
    
    // Don't close if clicking on an editable component
    if (e.target.closest('[data-component]')) {
        return;
    }
    
    // Close the edit panel
    closeEditPanel();
}

function selectComponent(component) {
    console.log('Selecting component:', component.dataset.component);
    
    // Remove previous selection
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
    }
    
    // Add selection to current component
    component.classList.add('selected-component');
    selectedComponent = component;
    
    // Show edit panel
    showEditPanel(component);
}

function showEditPanel(component) {
    console.log('Showing edit panel for:', component.dataset.component);
    
    // Close existing panel
    closeEditPanel();
    
    // Create new panel
    editPanel = document.createElement('div');
    editPanel.className = 'edit-panel';
    editPanel.innerHTML = `
        <div class="edit-panel-backdrop"></div>
        <div class="edit-panel-content">
            <div class="edit-panel-header">
                <h3>Edit ${component.dataset.component.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</h3>
                <button class="edit-panel-close" type="button">&times;</button>
            </div>
            <div class="edit-panel-body">
                <label for="edit-instructions">Describe your changes:</label>
                <textarea id="edit-instructions" placeholder="Examples:
• Change the color to blue
• Make the text larger and bold
• Add a gradient background
• Change the layout to horizontal
• Add an icon or emoji
• Modify the content text"></textarea>
                <div class="edit-panel-buttons">
                    <button class="btn-edit-apply" type="button">Apply Changes</button>
                    <button class="btn-edit-cancel" type="button">Cancel</button>
                </div>
                <div class="edit-panel-status"></div>
            </div>
        </div>
    `;
    
    document.body.appendChild(editPanel);
    isEditPanelOpen = true;
    
    // Add event listeners
    const closeBtn = editPanel.querySelector('.edit-panel-close');
    const cancelBtn = editPanel.querySelector('.btn-edit-cancel');
    const applyBtn = editPanel.querySelector('.btn-edit-apply');
    const textarea = editPanel.querySelector('#edit-instructions');
    
    closeBtn.addEventListener('click', closeEditPanel);
    cancelBtn.addEventListener('click', closeEditPanel);
    applyBtn.addEventListener('click', applyEdit);
    
    // Prevent panel from closing when clicking inside
    editPanel.querySelector('.edit-panel-content').addEventListener('click', function(e) {
        e.stopPropagation();
    });
    
    // Focus on textarea
    setTimeout(() => {
        textarea.focus();
    }, 100);
    
    console.log('Edit panel created and shown');
}

function closeEditPanel() {
    if (editPanel) {
        console.log('Closing edit panel');
        editPanel.remove();
        editPanel = null;
        isEditPanelOpen = false;
    }
    
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
        selectedComponent = null;
    }
}

async function applyEdit() {
    const instructions = document.getElementById('edit-instructions').value.trim();
    const statusDiv = document.querySelector('.edit-panel-status');
    const applyBtn = document.querySelector('.btn-edit-apply');
    
    console.log('Applying edit with instructions:', instructions);
    
    if (!instructions) {
        showStatus('Please enter some instructions', 'error');
        return;
    }
    
    if (!selectedComponent) {
        showStatus('No component selected', 'error');
        return;
    }
    
    // Show loading state
    const originalText = applyBtn.textContent;
    applyBtn.textContent = 'Applying Changes...';
    applyBtn.disabled = true;
    showStatus('Processing your request...', 'loading');
    
    try {
        console.log('Sending request to modify component...');
        
        const requestData = {
            component_html: selectedComponent.outerHTML,
            instructions: instructions,
            component_type: selectedComponent.dataset.component
        };
        
        console.log('Request data:', requestData);
        
        const response = await fetch('/modify-component', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log('Response result:', result);
        
        if (result.success && result.modified_html) {
            // Create a temporary container to parse the new HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = result.modified_html;
            const newComponent = tempDiv.firstElementChild;
            
            if (newComponent) {
                console.log('Replacing component with new HTML');
                
                // Replace the old component with the new one
                selectedComponent.parentNode.replaceChild(newComponent, selectedComponent);
                
                // Re-add editing functionality to the new component
                addEditingListenersToElement(newComponent);
                
                closeEditPanel();
                showNotification('Component updated successfully!', 'success');
                
                console.log('Component replacement completed');
            } else {
                throw new Error('Invalid HTML returned from server');
            }
        } else {
            throw new Error(result.error || 'Unknown error occurred');
        }
    } catch (error) {
        console.error('Edit error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        showNotification(`Failed to update: ${error.message}`, 'error');
    } finally {
        applyBtn.textContent = originalText;
        applyBtn.disabled = false;
    }
}

function addEditingListenersToElement(element) {
    if (element.dataset.component) {
        element.style.cursor = 'pointer';
        element.title = 'Click to edit this component';
        
        element.addEventListener('click', function(e) {
            e.stopPropagation();
            selectComponent(element);
        });
        
        element.addEventListener('mouseenter', function() {
            if (selectedComponent !== element) {
                element.classList.add('hover-editable');
            }
        });
        
        element.addEventListener('mouseleave', function() {
            element.classList.remove('hover-editable');
        });
    }
}

function showStatus(message, type) {
    const statusDiv = document.querySelector('.edit-panel-status');
    if (statusDiv) {
        statusDiv.innerHTML = `<div class="status-message status-${type}">${message}</div>`;
    }
}

function showNotification(message, type) {
    console.log(`Notification: ${message} (${type})`);
    
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" type="button">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Add close listener
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function injectEditingStyles() {
    const editStyles = `
        /* Editable component styles */
        [data-component] {
            position: relative;
            transition: all 0.2s ease;
        }
        
        .hover-editable {
            outline: 2px dashed rgba(59, 130, 246, 0.5) !important;
            outline-offset: 2px;
        }
        
        .selected-component {
            outline: 3px solid #3b82f6 !important;
            outline-offset: 2px;
            position: relative;
        }
        
        .selected-component::before {
            content: 'Click to edit - ' attr(data-component);
            position: absolute;
            top: -35px;
            left: 0;
            background: #3b82f6;
            color: white;
            padding: 4px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            z-index: 1000;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        
        /* Edit panel styles */
        .edit-panel {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: editPanelFadeIn 0.3s ease-out;
        }
        
        .edit-panel-backdrop {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(5px);
        }
        
        .edit-panel-content {
            position: relative;
            background: white;
            border-radius: 20px;
            box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3);
            min-width: 500px;
            max-width: 90vw;
            max-height: 90vh;
            overflow: hidden;
            animation: editPanelSlideIn 0.3s ease-out;
        }
        
        .edit-panel-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem 2rem;
            border-bottom: 1px solid #e5e7eb;
            background: #f9fafb;
        }
        
        .edit-panel-header h3 {
            margin: 0;
            color: #1f2937;
            font-size: 1.25rem;
            font-weight: 700;
        }
        
        .edit-panel-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #6b7280;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s ease;
        }
        
        .edit-panel-close:hover {
            background: #e5e7eb;
            color: #374151;
        }
        
        .edit-panel-body {
            padding: 2rem;
        }
        
        .edit-panel-body label {
            display: block;
            margin-bottom: 0.75rem;
            font-weight: 600;
            color: #374151;
            font-size: 0.95rem;
        }
        
        .edit-panel-body textarea {
            width: 100%;
            height: 120px;
            padding: 1rem;
            border: 2px solid #d1d5db;
            border-radius: 12px;
            font-family: inherit;
            font-size: 0.95rem;
            resize: vertical;
            transition: border-color 0.2s ease;
            background: #f9fafb;
            line-height: 1.5;
        }
        
        .edit-panel-body textarea:focus {
            outline: none;
            border-color: #3b82f6;
            background: white;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .edit-panel-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            justify-content: flex-end;
        }
        
        .btn-edit-apply,
        .btn-edit-cancel {
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 0.95rem;
        }
        
        .btn-edit-apply {
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            color: white;
        }
        
        .btn-edit-apply:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }
        
        .btn-edit-apply:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }
        
        .btn-edit-cancel {
            background: #f3f4f6;
            color: #6b7280;
            border: 1px solid #d1d5db;
        }
        
        .btn-edit-cancel:hover {
            background: #e5e7eb;
            color: #374151;
        }
        
        .edit-panel-status {
            margin-top: 1rem;
            min-height: 24px;
        }
        
        .status-message {
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        .status-loading {
            background: #dbeafe;
            color: #1d4ed8;
            border: 1px solid #93c5fd;
        }
        
        .status-error {
            background: #fee2e2;
            color: #dc2626;
            border: 1px solid #fca5a5;
        }
        
        /* Notification styles */
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10001;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: notificationSlideIn 0.3s ease-out;
            max-width: 400px;
        }
        
        .notification-success {
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
        }
        
        .notification-error {
            background: linear-gradient(135deg, #ef4444, #dc2626);
            color: white;
        }
        
        .notification-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 1.5rem;
        }
        
        .notification-message {
            font-weight: 500;
            font-size: 0.95rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: inherit;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            margin-left: 1rem;
            opacity: 0.8;
            transition: opacity 0.2s ease;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .notification-close:hover {
            opacity: 1;
        }
        
        /* Animations */
        @keyframes editPanelFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes editPanelSlideIn {
            from {
                opacity: 0;
                transform: scale(0.9) translateY(-20px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }
        
        @keyframes notificationSlideIn {
            from {
                opacity: 0;
                transform: translateX(100%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
            .edit-panel-content {
                min-width: 95vw;
                margin: 0 2.5vw;
            }
            
            .edit-panel-header,
            .edit-panel-body {
                padding: 1rem;
            }
            
            .edit-panel-buttons {
                flex-direction: column;
            }
            
            .btn-edit-apply,
            .btn-edit-cancel {
                width: 100%;
            }
            
            .notification {
                right: 10px;
                left: 10px;
                max-width: none;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = editStyles;
    document.head.appendChild(styleSheet);
}

// Form submission handler
document.addEventListener('submit', function(e) {
    if (e.target.classList.contains('form')) {
        e.preventDefault();
        showNotification('Thank you for your message! I will get back to you soon.', 'success');
        e.target.reset();
    }
});

// Debug function
window.debugEditing = function() {
    console.log('=== EDITING DEBUG INFO ===');
    console.log('Selected component:', selectedComponent);
    console.log('Edit panel open:', isEditPanelOpen);
    console.log('Edit panel element:', editPanel);
    console.log('Editable components:', document.querySelectorAll('[data-component]').length);
    console.log('========================');
};

console.log('Enhanced editing script loaded. Type debugEditing() in console for debug info.');
