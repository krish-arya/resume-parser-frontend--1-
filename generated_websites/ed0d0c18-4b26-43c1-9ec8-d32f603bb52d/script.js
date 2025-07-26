
// FIXED EDITING SYSTEM WITH GROQ BACKEND - COMPREHENSIVE LOGGING
console.log('🚀 Starting portfolio with FIXED editing system...');

// Global state management
window.EditingSystem = {
    selectedComponent: null,
    editPanel: null,
    isEditPanelOpen: false,
    editingInitialized: false,
    componentRegistry: new Map()
};

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded - initializing systems...');
    
    initializeNavigation();
    initializeAnimations();
    initializeEditingSystem();
    
    console.log('✅ All systems initialized successfully');
});

function initializeNavigation() {
    console.log('🧭 Initializing navigation...');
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
    
    console.log('✅ Navigation initialized');
}

function initializeAnimations() {
    console.log('🎨 Initializing animations...');
    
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
    
    console.log('✅ Animations initialized');
}

function initializeEditingSystem() {
    if (window.EditingSystem.editingInitialized) {
        console.log('⚠️ Editing system already initialized');
        return;
    }
    
    console.log('🔧 Initializing FIXED editing system with comprehensive logging...');
    
    // Inject editing styles
    injectEditingStyles();
    
    // Setup all editable components
    setupEditableComponents();
    
    // Setup global event handlers
    setupGlobalEventHandlers();
    
    window.EditingSystem.editingInitialized = true;
    
    const editableCount = document.querySelectorAll('[data-component]').length;
    console.log(`✅ FIXED editing system initialized with ${editableCount} editable components`);
    
    // Log all components for debugging
    document.querySelectorAll('[data-component]').forEach((comp, i) => {
        console.log(`  📝 Component ${i + 1}: ${comp.dataset.component} (${comp.tagName})`);
    });
}

function setupEditableComponents() {
    const editableComponents = document.querySelectorAll('[data-component]');
    console.log(`🎯 Setting up ${editableComponents.length} editable components...`);
    
    editableComponents.forEach((component, index) => {
        if (!component.dataset.component) {
            console.warn(`⚠️ Component ${index} missing data-component attribute`);
            return;
        }
        
        // Generate unique ID for this component
        const componentId = `edit_${Date.now()}_${index}`;
        component.setAttribute('data-edit-id', componentId);
        
        // Store in registry
        window.EditingSystem.componentRegistry.set(componentId, {
            element: component,
            type: component.dataset.component,
            originalHTML: component.outerHTML
        });
        
        // Setup visual indicators
        component.style.cursor = 'pointer';
        component.title = `Click to edit: ${component.dataset.component}`;
        
        // Add event listeners
        component.addEventListener('click', function(e) {
            e.stopPropagation();
            e.preventDefault();
            console.log(`🎯 Component clicked: ${this.dataset.component} (ID: ${componentId})`);
            selectComponentForEditing(this, componentId);
        });
        
        component.addEventListener('mouseenter', function() {
            if (window.EditingSystem.selectedComponent !== this) {
                this.classList.add('hover-editable');
            }
        });
        
        component.addEventListener('mouseleave', function() {
            this.classList.remove('hover-editable');
        });
        
        console.log(`  ✅ Setup component: ${component.dataset.component} (ID: ${componentId})`);
    });
}

function setupGlobalEventHandlers() {
    console.log('🌐 Setting up global event handlers...');
    
    // Global click handler - only close panel when clicking truly outside
    document.addEventListener('click', function(e) {
        // Don't close if clicking inside the edit panel
        if (window.EditingSystem.editPanel && window.EditingSystem.editPanel.contains(e.target)) {
            return;
        }
        
        // Don't close if clicking on an editable component
        if (e.target.closest('[data-component]')) {
            return;
        }
        
        // Close the edit panel if open
        if (window.EditingSystem.isEditPanelOpen) {
            console.log('🔒 Closing edit panel due to outside click');
            closeEditPanel();
        }
    });
    
    // Escape key handler
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && window.EditingSystem.isEditPanelOpen) {
            console.log('🔒 Closing edit panel due to Escape key');
            closeEditPanel();
        }
    });
    
    console.log('✅ Global event handlers setup complete');
}

function selectComponentForEditing(component, componentId) {
    console.log(`🎯 SELECTING COMPONENT FOR EDITING:`);
    console.log(`  📝 Component: ${component.dataset.component}`);
    console.log(`  🆔 ID: ${componentId}`);
    console.log(`  📄 Element:`, component);
    
    // Validate component
    if (!component || !component.dataset.component) {
        console.error('❌ CRITICAL: Invalid component selected');
        showNotification('Invalid component selected', 'error');
        return;
    }
    
    // Clear previous selection
    if (window.EditingSystem.selectedComponent) {
        window.EditingSystem.selectedComponent.classList.remove('selected-component');
        console.log(`🔄 Cleared previous selection`);
    }
    
    // Set new selection
    component.classList.add('selected-component');
    window.EditingSystem.selectedComponent = component;
    
    console.log(`✅ COMPONENT SUCCESSFULLY SELECTED: ${component.dataset.component}`);
    console.log(`📍 Selected component stored in window.EditingSystem.selectedComponent`);
    
    // Show edit panel
    showEditPanel(component);
}

function showEditPanel(component) {
    console.log(`📝 SHOWING EDIT PANEL FOR: ${component.dataset.component}`);
    
    // Close any existing panel
    closeEditPanel();
    
    // Create the edit panel
    const editPanel = document.createElement('div');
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
                    <strong>Component:</strong> ${component.dataset.component}<br>
                    <strong>Element:</strong> ${component.tagName.toLowerCase()}<br>
                    <strong>Status:</strong> <span class="status-ready">Ready for editing</span>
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
    window.EditingSystem.editPanel = editPanel;
    window.EditingSystem.isEditPanelOpen = true;
    
    // Setup event listeners
    const closeBtn = editPanel.querySelector('.edit-panel-close');
    const cancelBtn = editPanel.querySelector('.btn-edit-cancel');
    const applyBtn = editPanel.querySelector('.btn-edit-apply');
    const textarea = editPanel.querySelector('#edit-instructions');
    
    closeBtn.addEventListener('click', closeEditPanel);
    cancelBtn.addEventListener('click', closeEditPanel);
    applyBtn.addEventListener('click', applyEditChanges);
    
    // Prevent panel from closing when clicking inside content
    const panelContent = editPanel.querySelector('.edit-panel-content');
    panelContent.addEventListener('click', function(e) {
        e.stopPropagation();
    });
    
    // Focus on textarea
    setTimeout(() => {
        textarea.focus();
    }, 150);
    
    console.log('✅ Edit panel created and displayed successfully');
}

function closeEditPanel() {
    console.log('🔒 CLOSING EDIT PANEL');
    
    if (window.EditingSystem.editPanel) {
        window.EditingSystem.editPanel.remove();
        window.EditingSystem.editPanel = null;
        window.EditingSystem.isEditPanelOpen = false;
        console.log('✅ Edit panel closed');
    }
    
    if (window.EditingSystem.selectedComponent) {
        window.EditingSystem.selectedComponent.classList.remove('selected-component');
        console.log(`🔄 Deselected component: ${window.EditingSystem.selectedComponent.dataset.component}`);
        window.EditingSystem.selectedComponent = null;
    }
}

async function applyEditChanges() {
    console.log('🚀 APPLYING EDIT CHANGES - COMPREHENSIVE LOGGING');
    
    const instructions = document.getElementById('edit-instructions').value.trim();
    const statusDiv = document.querySelector('.edit-panel-status');
    const applyBtn = document.querySelector('.btn-edit-apply');
    
    // CRITICAL VALIDATION - Check if component is still selected
    console.log('🔍 VALIDATION CHECK:');
    console.log(`  📝 Selected component exists: ${!!window.EditingSystem.selectedComponent}`);
    console.log(`  📄 Instructions provided: ${!!instructions}`);
    console.log(`  🎯 Component details:`, window.EditingSystem.selectedComponent);
    
    if (!window.EditingSystem.selectedComponent) {
        console.error('❌ CRITICAL ERROR: No component selected during apply');
        console.error('❌ This should never happen - component selection was lost');
        showStatus('❌ CRITICAL: No component selected - please try again', 'error');
        showNotification('Component selection was lost. Please close this panel and click on a component again.', 'error');
        return;
    }
    
    if (!instructions) {
        console.warn('⚠️ No instructions provided');
        showStatus('⚠️ Please enter some instructions', 'error');
        showNotification('Please enter some instructions', 'error');
        return;
    }
    
    // Log detailed information about the request
    console.log('📋 REQUEST DETAILS:');
    console.log(`  📝 Instructions: "${instructions}"`);
    console.log(`  🎯 Component type: ${window.EditingSystem.selectedComponent.dataset.component}`);
    console.log(`  📄 Component HTML length: ${window.EditingSystem.selectedComponent.outerHTML.length}`);
    console.log(`  🔗 Component HTML preview:`, window.EditingSystem.selectedComponent.outerHTML.substring(0, 200) + '...');
    
    // Show loading state
    const originalText = applyBtn.textContent;
    applyBtn.textContent = '⏳ Processing with GROQ AI...';
    applyBtn.disabled = true;
    showStatus('🤖 Sending request to GROQ AI backend...', 'loading');
    
    try {
        // Prepare request data
        const requestData = {
            component_html: window.EditingSystem.selectedComponent.outerHTML,
            instructions: instructions,
            component_type: window.EditingSystem.selectedComponent.dataset.component
        };
        
        console.log('📤 SENDING REQUEST TO BACKEND:');
        console.log('  🎯 Endpoint: /modify-component');
        console.log('  📋 Request data keys:', Object.keys(requestData));
        console.log('  📄 Component HTML length:', requestData.component_html.length);
        console.log('  📝 Instructions:', requestData.instructions);
        console.log('  🏷️ Component type:', requestData.component_type);
        
        const response = await fetch('/modify-component', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });
        
        console.log(`📥 BACKEND RESPONSE:`);
        console.log(`  📊 Status: ${response.status}`);
        console.log(`  ✅ OK: ${response.ok}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ HTTP ERROR: ${response.status}`);
            console.error(`❌ Error details: ${errorText}`);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('📋 BACKEND RESULT:');
        console.log(`  ✅ Success: ${result.success}`);
        console.log(`  📄 Modified HTML provided: ${!!result.modified_html}`);
        
        if (result.success && result.modified_html) {
            console.log('🔄 PROCESSING MODIFIED HTML:');
            console.log(`  📄 Modified HTML length: ${result.modified_html.length}`);
            console.log(`  📝 Modified HTML preview: ${result.modified_html.substring(0, 200)}...`);
            
            // Create temporary container to parse new HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = result.modified_html.trim();
            const newComponent = tempDiv.firstElementChild;
            
            if (newComponent && newComponent.dataset) {
                console.log('🔄 REPLACING COMPONENT IN DOM:');
                console.log(`  📝 New component type: ${newComponent.dataset.component}`);
                console.log(`  🏷️ New component tag: ${newComponent.tagName}`);
                
                // Store parent and position for replacement
                const parent = window.EditingSystem.selectedComponent.parentNode;
                const nextSibling = window.EditingSystem.selectedComponent.nextSibling;
                
                // Replace the component
                parent.replaceChild(newComponent, window.EditingSystem.selectedComponent);
                
                // Update our reference
                window.EditingSystem.selectedComponent = newComponent;
                
                // Re-setup editing for the new component
                setupSingleComponent(newComponent);
                
                // Close edit panel
                closeEditPanel();
                
                // Show success
                showNotification('✅ Component updated successfully with GROQ AI!', 'success');
                console.log('🎉 COMPONENT REPLACEMENT COMPLETED SUCCESSFULLY');
                
            } else {
                console.error('❌ Invalid HTML structure returned from backend');
                throw new Error('Invalid HTML structure returned from server');
            }
        } else {
            console.error('❌ Backend returned unsuccessful result:', result);
            throw new Error(result.error || 'Unknown error occurred');
        }
    } catch (error) {
        console.error('❌ EDIT ERROR OCCURRED:');
        console.error(`  🚨 Error type: ${error.constructor.name}`);
        console.error(`  📝 Error message: ${error.message}`);
        console.error(`  📋 Full error:`, error);
        
        showStatus(`❌ Error: ${error.message}`, 'error');
        showNotification(`Failed to update component: ${error.message}`, 'error');
    } finally {
        // Reset button state
        applyBtn.textContent = originalText;
        applyBtn.disabled = false;
        console.log('🔄 Button state reset');
    }
}

function setupSingleComponent(component) {
    console.log(`🔧 Setting up single component: ${component.dataset.component}`);
    
    // Generate unique ID
    const componentId = `edit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    component.setAttribute('data-edit-id', componentId);
    
    // Store in registry
    window.EditingSystem.componentRegistry.set(componentId, {
        element: component,
        type: component.dataset.component,
        originalHTML: component.outerHTML
    });
    
    // Setup visual indicators
    component.style.cursor = 'pointer';
    component.title = `Click to edit: ${component.dataset.component}`;
    
    // Add event listeners
    component.addEventListener('click', function(e) {
        e.stopPropagation();
        e.preventDefault();
        console.log(`🎯 Component clicked: ${this.dataset.component} (ID: ${componentId})`);
        selectComponentForEditing(this, componentId);
    });
    
    component.addEventListener('mouseenter', function() {
        if (window.EditingSystem.selectedComponent !== this) {
            this.classList.add('hover-editable');
        }
    });
    
    component.addEventListener('mouseleave', function() {
        this.classList.remove('hover-editable');
    });
    
    console.log(`✅ Single component setup complete: ${component.dataset.component}`);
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
    console.log(`📊 Status: ${message} (${type})`);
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
            content: '✏️ ' attr(data-component) ' - Ready to edit';
            position: absolute;
            top: -40px;
            left: 0;
            background: linear-gradient(135deg, #10b981, #059669);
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
            background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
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
        
        .status-ready {
            color: #059669;
            font-weight: 600;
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
    
    console.log('🎨 Enhanced editing styles injected');
}

// Debug functions for troubleshooting
window.debugEditingSystem = function() {
    console.log('=== 🔍 COMPREHENSIVE EDITING SYSTEM DEBUG ===');
    console.log('📊 System State:');
    console.log(`  ✅ Initialized: ${window.EditingSystem.editingInitialized}`);
    console.log(`  📝 Selected component:`, window.EditingSystem.selectedComponent);
    console.log(`  🎛️ Edit panel open: ${window.EditingSystem.isEditPanelOpen}`);
    console.log(`  📋 Component registry size: ${window.EditingSystem.componentRegistry.size}`);
    
    console.log('📝 Available Components:');
    const editableComponents = document.querySelectorAll('[data-component]');
    editableComponents.forEach((comp, i) => {
        console.log(`  ${i + 1}. ${comp.dataset.component} - ${comp.tagName} (ID: ${comp.getAttribute('data-edit-id')})`);
    });
    
    console.log('🎯 Registry Contents:');
    window.EditingSystem.componentRegistry.forEach((data, id) => {
        console.log(`  ${id}: ${data.type} (${data.element.tagName})`);
    });
    
    console.log('===============================================');
};

window.testComponentSelection = function() {
    const components = document.querySelectorAll('[data-component]');
    if (components.length > 0) {
        console.log('🧪 Testing component selection with first component...');
        const testComponent = components[0];
        const testId = testComponent.getAttribute('data-edit-id') || 'test-id';
        selectComponentForEditing(testComponent, testId);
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

console.log('🎉 FIXED EDITING SYSTEM WITH GROQ BACKEND LOADED SUCCESSFULLY!');
console.log('💡 Debug commands: debugEditingSystem(), testComponentSelection()');
console.log('🤖 Backend: GROQ AI for component modifications');
