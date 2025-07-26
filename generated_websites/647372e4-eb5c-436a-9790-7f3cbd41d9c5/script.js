
// Global variables for editing - MUST be declared first
let selectedComponent = null;
let editPanel = null;
let isEditPanelOpen = false;
let editingInitialized = false;

// Enhanced editing functionality with bulletproof component selection
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Portfolio website loaded successfully');
    
    // Initialize all functionality
    initializeNavigation();
    initializeAnimations();
    initializeEditing();
    
    console.log('✅ All systems initialized');
});

function initializeNavigation() {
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
}

function initializeAnimations() {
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
}

function initializeEditing() {
    if (editingInitialized) {
        console.log('⚠️ Editing already initialized');
        return;
    }
    
    console.log('🔧 Initializing editing functionality...');
    
    // Add editing styles first
    injectEditingStyles();
    
    // Add click listeners to all editable components
    setupEditingListeners();
    
    // Add global event listeners
    setupGlobalEventListeners();
    
    editingInitialized = true;
    console.log('✅ Editing functionality initialized successfully');
    
    // Debug info
    const editableCount = document.querySelectorAll('[data-component]').length;
    console.log(`📝 Found ${editableCount} editable components`);
}

function setupEditingListeners() {
    const editableComponents = document.querySelectorAll('[data-component]');
    console.log(`🎯 Setting up listeners for ${editableComponents.length} components`);
    
    editableComponents.forEach((component, index) => {
        // Ensure component has proper attributes
        if (!component.dataset.component) {
            console.warn(`Component ${index} missing data-component attribute`);
            return;
        }
        
        // Add visual indicators
        component.style.cursor = 'pointer';
        component.title = `Click to edit: ${component.dataset.component}`;
        
        // Remove any existing listeners to prevent duplicates
        component.removeEventListener('click', handleComponentClick);
        component.removeEventListener('mouseenter', handleComponentHover);
        component.removeEventListener('mouseleave', handleComponentLeave);
        
        // Add new listeners
        component.addEventListener('click', handleComponentClick);
        component.addEventListener('mouseenter', handleComponentHover);
        component.addEventListener('mouseleave', handleComponentLeave);
        
        console.log(`✅ Listeners added to: ${component.dataset.component}`);
    });
}

function handleComponentClick(e) {
    e.stopPropagation();
    e.preventDefault();
    
    const component = e.currentTarget;
    console.log(`🎯 Component clicked: ${component.dataset.component}`);
    
    selectComponent(component);
}

function handleComponentHover(e) {
    const component = e.currentTarget;
    if (selectedComponent !== component) {
        component.classList.add('hover-editable');
    }
}

function handleComponentLeave(e) {
    const component = e.currentTarget;
    component.classList.remove('hover-editable');
}

function setupGlobalEventListeners() {
    // Global click listener to close panel
    document.addEventListener('click', function(e) {
        // Don't close if clicking inside the edit panel
        if (editPanel && editPanel.contains(e.target)) {
            return;
        }
        
        // Don't close if clicking on an editable component (handled separately)
        if (e.target.closest('[data-component]')) {
            return;
        }
        
        // Close the edit panel
        closeEditPanel();
    });
    
    // Escape key to close panel
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isEditPanelOpen) {
            closeEditPanel();
        }
    });
}

function selectComponent(component) {
    console.log(`🎯 Selecting component: ${component.dataset.component}`);
    
    // Validate component
    if (!component || !component.dataset.component) {
        console.error('❌ Invalid component selected');
        showNotification('Invalid component selected', 'error');
        return;
    }
    
    // Remove previous selection
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
        console.log(`🔄 Deselected: ${selectedComponent.dataset.component}`);
    }
    
    // Add selection to current component
    component.classList.add('selected-component');
    selectedComponent = component;
    
    console.log(`✅ Component selected: ${selectedComponent.dataset.component}`);
    
    // Show edit panel
    showEditPanel(component);
}

function showEditPanel(component) {
    console.log(`📝 Showing edit panel for: ${component.dataset.component}`);
    
    // Close existing panel first
    closeEditPanel();
    
    // Create new panel
    editPanel = document.createElement('div');
    editPanel.className = 'edit-panel';
    editPanel.innerHTML = `
        <div class="edit-panel-backdrop"></div>
        <div class="edit-panel-content">
            <div class="edit-panel-header">
                <h3>✏️ Edit ${formatComponentName(component.dataset.component)}</h3>
                <button class="edit-panel-close" type="button" title="Close">&times;</button>
            </div>
            <div class="edit-panel-body">
                <div class="component-info">
                    <strong>Component:</strong> ${component.dataset.component}
                </div>
                <label for="edit-instructions">Describe your changes:</label>
                <textarea id="edit-instructions" placeholder="Examples:
• Change the background color to blue
• Make the text larger and bold
• Add a gradient background
• Change the layout to horizontal
• Add icons or emojis
• Modify the content text
• Change colors to match a theme"></textarea>
                <div class="edit-panel-buttons">
                    <button class="btn-edit-apply" type="button">🚀 Apply Changes</button>
                    <button class="btn-edit-cancel" type="button">❌ Cancel</button>
                </div>
                <div class="edit-panel-status"></div>
            </div>
        </div>
    `;
    
    document.body.appendChild(editPanel);
    isEditPanelOpen = true;
    
    // Add event listeners with proper binding
    const closeBtn = editPanel.querySelector('.edit-panel-close');
    const cancelBtn = editPanel.querySelector('.btn-edit-cancel');
    const applyBtn = editPanel.querySelector('.btn-edit-apply');
    const textarea = editPanel.querySelector('#edit-instructions');
    
    closeBtn.addEventListener('click', closeEditPanel);
    cancelBtn.addEventListener('click', closeEditPanel);
    applyBtn.addEventListener('click', applyEdit);
    
    // Prevent panel from closing when clicking inside content
    const panelContent = editPanel.querySelector('.edit-panel-content');
    panelContent.addEventListener('click', function(e) {
        e.stopPropagation();
    });
    
    // Focus on textarea after a short delay
    setTimeout(() => {
        textarea.focus();
    }, 150);
    
    console.log('✅ Edit panel created and displayed');
}

function closeEditPanel() {
    console.log('🔒 Closing edit panel');
    
    if (editPanel) {
        editPanel.remove();
        editPanel = null;
        isEditPanelOpen = false;
        console.log('✅ Edit panel closed');
    }
    
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
        console.log(`🔄 Deselected component: ${selectedComponent.dataset.component}`);
        selectedComponent = null;
    }
}

async function applyEdit() {
    console.log('🚀 Applying edit...');
    
    const instructions = document.getElementById('edit-instructions').value.trim();
    const statusDiv = document.querySelector('.edit-panel-status');
    const applyBtn = document.querySelector('.btn-edit-apply');
    
    // Validate inputs
    if (!instructions) {
        showStatus('⚠️ Please enter some instructions', 'error');
        showNotification('Please enter some instructions', 'error');
        return;
    }
    
    if (!selectedComponent) {
        console.error('❌ No component selected during apply');
        showStatus('❌ No component selected', 'error');
        showNotification('No component selected. Please try selecting the component again.', 'error');
        return;
    }
    
    console.log(`📝 Instructions: ${instructions}`);
    console.log(`🎯 Selected component: ${selectedComponent.dataset.component}`);
    console.log(`📄 Component HTML length: ${selectedComponent.outerHTML.length}`);
    
    // Show loading state
    const originalText = applyBtn.textContent;
    applyBtn.textContent = '⏳ Applying Changes...';
    applyBtn.disabled = true;
    showStatus('🔄 Processing your request with AI...', 'loading');
    
    try {
        const requestData = {
            component_html: selectedComponent.outerHTML,
            instructions: instructions,
            component_type: selectedComponent.dataset.component
        };
        
        console.log('📤 Sending request to server...');
        
        const response = await fetch('/modify-component', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });
        
        console.log(`📥 Response status: ${response.status}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('📋 Response result:', result);
        
        if (result.success && result.modified_html) {
            console.log('✅ Received modified HTML');
            
            // Create a temporary container to parse the new HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = result.modified_html.trim();
            const newComponent = tempDiv.firstElementChild;
            
            if (newComponent && newComponent.dataset) {
                console.log('🔄 Replacing component in DOM...');
                
                // Store reference to parent for re-adding listeners
                const parent = selectedComponent.parentNode;
                const nextSibling = selectedComponent.nextSibling;
                
                // Replace the component
                parent.replaceChild(newComponent, selectedComponent);
                
                // Re-add editing functionality to the new component
                setupEditingListenersForElement(newComponent);
                
                // Close edit panel
                closeEditPanel();
                
                // Show success
                showNotification('✅ Component updated successfully!', 'success');
                console.log('🎉 Component replacement completed successfully');
                
            } else {
                throw new Error('Invalid HTML structure returned from server');
            }
        } else {
            throw new Error(result.error || 'Unknown error occurred');
        }
    } catch (error) {
        console.error('❌ Edit error:', error);
        showStatus(`❌ Error: ${error.message}`, 'error');
        showNotification(`Failed to update: ${error.message}`, 'error');
    } finally {
        // Reset button state
        applyBtn.textContent = originalText;
        applyBtn.disabled = false;
    }
}

function setupEditingListenersForElement(element) {
    if (!element.dataset.component) return;
    
    console.log(`🔧 Adding listeners to new element: ${element.dataset.component}`);
    
    element.style.cursor = 'pointer';
    element.title = `Click to edit: ${element.dataset.component}`;
    
    element.addEventListener('click', handleComponentClick);
    element.addEventListener('mouseenter', handleComponentHover);
    element.addEventListener('mouseleave', handleComponentLeave);
    
    // Also setup listeners for any child components
    const childComponents = element.querySelectorAll('[data-component]');
    childComponents.forEach(child => {
        setupEditingListenersForElement(child);
    });
}

function formatComponentName(componentName) {
    return componentName
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function showStatus(message, type) {
    const statusDiv = document.querySelector('.edit-panel-status');
    if (statusDiv) {
        statusDiv.innerHTML = `<div class="status-message status-${type}">${message}</div>`;
    }
}

function showNotification(message, type) {
    console.log(`📢 Notification: ${message} (${type})`);
    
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
        /* Enhanced editable component styles */
        [data-component] {
            position: relative;
            transition: all 0.2s ease;
        }
        
        .hover-editable {
            outline: 2px dashed rgba(59, 130, 246, 0.6) !important;
            outline-offset: 3px;
            background: rgba(59, 130, 246, 0.05) !important;
        }
        
        .selected-component {
            outline: 3px solid #3b82f6 !important;
            outline-offset: 3px;
            position: relative;
            background: rgba(59, 130, 246, 0.1) !important;
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.3) !important;
        }
        
        .selected-component::before {
            content: '✏️ ' attr(data-component) ' - Click to edit';
            position: absolute;
            top: -40px;
            left: 0;
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            color: white;
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 600;
            z-index: 1001;
            white-space: nowrap;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            animation: editTooltip 0.3s ease-out;
        }
        
        @keyframes editTooltip {
            from {
                opacity: 0;
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        /* Enhanced edit panel styles */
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
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(8px);
        }
        
        .edit-panel-content {
            position: relative;
            background: white;
            border-radius: 24px;
            box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4);
            min-width: 520px;
            max-width: 90vw;
            max-height: 90vh;
            overflow: hidden;
            animation: editPanelSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        .edit-panel-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem 2rem;
            border-bottom: 1px solid #e5e7eb;
            background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        }
        
        .edit-panel-header h3 {
            margin: 0;
            color: #1f2937;
            font-size: 1.3rem;
            font-weight: 700;
        }
        
        .edit-panel-close {
            background: none;
            border: none;
            font-size: 1.8rem;
            cursor: pointer;
            color: #6b7280;
            padding: 0;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s ease;
        }
        
        .edit-panel-close:hover {
            background: #fee2e2;
            color: #dc2626;
            transform: scale(1.1);
        }
        
        .edit-panel-body {
            padding: 2rem;
        }
        
        .component-info {
            background: #f0f9ff;
            border: 1px solid #bae6fd;
            border-radius: 8px;
            padding: 0.75rem 1rem;
            margin-bottom: 1rem;
            font-size: 0.9rem;
            color: #0c4a6e;
        }
        
        .edit-panel-body label {
            display: block;
            margin-bottom: 0.75rem;
            font-weight: 600;
            color: #374151;
            font-size: 1rem;
        }
        
        .edit-panel-body textarea {
            width: 100%;
            height: 140px;
            padding: 1rem;
            border: 2px solid #d1d5db;
            border-radius: 12px;
            font-family: inherit;
            font-size: 0.95rem;
            resize: vertical;
            transition: all 0.2s ease;
            background: #f9fafb;
            line-height: 1.5;
        }
        
        .edit-panel-body textarea:focus {
            outline: none;
            border-color: #3b82f6;
            background: white;
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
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
            border-radius: 12px;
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
            transform: translateY(-1px);
        }
        
        .edit-panel-status {
            margin-top: 1rem;
            min-height: 28px;
        }
        
        .status-message {
            padding: 0.75rem 1rem;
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
        
        /* Enhanced notification styles */
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10001;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: notificationSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            max-width: 420px;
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
            font-size: 1.3rem;
            cursor: pointer;
            padding: 0;
            margin-left: 1rem;
            opacity: 0.8;
            transition: opacity 0.2s ease;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
        }
        
        .notification-close:hover {
            opacity: 1;
            background: rgba(255, 255, 255, 0.2);
        }
        
        /* Enhanced animations */
        @keyframes editPanelFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes editPanelSlideIn {
            from {
                opacity: 0;
                transform: scale(0.8) translateY(-40px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }
        
        @keyframes notificationSlideIn {
            from {
                opacity: 0;
                transform: translateX(100%) scale(0.8);
            }
            to {
                opacity: 1;
                transform: translateX(0) scale(1);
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
            
            .selected-component::before {
                font-size: 10px;
                padding: 4px 8px;
                top: -32px;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = editStyles;
    document.head.appendChild(styleSheet);
    
    console.log('🎨 Editing styles injected');
}

// Debug functions
window.debugEditing = function() {
    console.log('=== 🔍 EDITING DEBUG INFO ===');
    console.log('Selected component:', selectedComponent);
    console.log('Edit panel open:', isEditPanelOpen);
    console.log('Edit panel element:', editPanel);
    console.log('Editing initialized:', editingInitialized);
    
    const editableComponents = document.querySelectorAll('[data-component]');
    console.log(`Editable components: ${editableComponents.length}`);
    
    editableComponents.forEach((comp, i) => {
        console.log(`  ${i + 1}. ${comp.dataset.component} - ${comp.tagName}`);
    });
    
    console.log('============================');
};

window.testComponentSelection = function() {
    const components = document.querySelectorAll('[data-component]');
    if (components.length > 0) {
        console.log('🧪 Testing component selection...');
        selectComponent(components[0]);
    } else {
        console.log('❌ No components found to test');
    }
};

// Form submission handler
document.addEventListener('submit', function(e) {
    if (e.target.classList.contains('form')) {
        e.preventDefault();
        showNotification('Thank you for your message! I will get back to you soon.', 'success');
        e.target.reset();
    }
});

console.log('🎉 Enhanced editing script loaded successfully!');
console.log('💡 Debug commands: debugEditing(), testComponentSelection()');
