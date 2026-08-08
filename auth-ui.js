(function(){
    var modal = document.getElementById('authModal');
    var accountPanel = document.getElementById('accountPanel');
    if(!modal) return;

    var openBtn = document.getElementById('openAuthBtn');
    var closeBtn = document.getElementById('authCloseBtn');
    var userMenu = document.getElementById('userMenu');
    var userMenuBtn = document.getElementById('userMenuBtn');
    var userDropdown = document.getElementById('userDropdown');
    var userAvatar = document.getElementById('userAvatar');
    var userNameShort = document.getElementById('userNameShort');
    var accountCloseBtn = document.getElementById('accountCloseBtn');
    var accountOverlay = document.getElementById('accountOverlay');
    var welcomeToast = document.getElementById('welcomeToast');
    var forms = document.querySelectorAll('.auth-form');
    var goSignup = document.getElementById('goSignup');
    var goSignin = document.getElementById('goSignin');
    var signinMethodTabs = document.querySelectorAll('[data-signin-method]');
    var signinEmailField = document.getElementById('signinEmailField');
    var signinPhoneField = document.getElementById('signinPhoneField');
    var signinMethodInput = document.getElementById('signinMethod');
    var toastTimer;

    var currentSigninMethod = 'email';

    function openModal(tab){
        modal.classList.add('active');
        switchTab(tab || 'signin');
    }
    function closeModal(){ modal.classList.remove('active'); }

    function switchTab(name){
        forms.forEach(function(f){
            f.classList.toggle('active', f.id === name + 'Form');
        });
    }

    function setSigninMethod(method){
        currentSigninMethod = method;
        if(signinMethodInput) signinMethodInput.value = method;
        signinMethodTabs.forEach(function(tab){
            tab.classList.toggle('active', tab.getAttribute('data-signin-method') === method);
        });
        if(signinEmailField) signinEmailField.classList.toggle('hidden', method !== 'email');
        if(signinPhoneField) signinPhoneField.classList.toggle('hidden', method !== 'phone');
        var emailInput = document.getElementById('signinEmail');
        var phoneInput = document.getElementById('signinPhone');
        if(emailInput) emailInput.required = method === 'email';
        if(phoneInput) phoneInput.required = method === 'phone';
    }

    function showWelcome(name){
        if(!welcomeToast) return;
        welcomeToast.innerHTML = '👋 Welcome back, <strong>' + name + '</strong>! Member perks unlocked.';
        welcomeToast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function(){ welcomeToast.classList.remove('show'); }, 3500);
    }

    function updateNavbar(){
        var loggedIn = KitchenMateAuth.isLoggedIn();
        if(openBtn) openBtn.classList.toggle('hidden', loggedIn);
        if(userMenu) userMenu.classList.toggle('hidden', !loggedIn);
        if(loggedIn){
            var user = KitchenMateAuth.getUser();
            if(userAvatar) userAvatar.textContent = KitchenMateAuth.getInitials(user.name);
            if(userNameShort) userNameShort.textContent = KitchenMateAuth.getShortName();
        }
        updateMemberBadge();
    }

    function updateMemberBadge(){
        var badge = document.getElementById('memberBadge');
        if(badge) badge.classList.toggle('visible', KitchenMateAuth.isLoggedIn());
        var discountRow = document.getElementById('memberDiscountRow');
        if(discountRow){
            discountRow.classList.toggle('hidden', !KitchenMateAuth.isLoggedIn());
            var cart = window.KitchenMateCart ? KitchenMateCart.getCart() : [];
            var subtotal = cart.reduce(function(s,i){ return s + i.price * i.qty; }, 0);
            var discount = subtotal * KitchenMateAuth.getMemberDiscount();
            var el = document.getElementById('memberDiscount');
            if(el) el.textContent = '- ' + KitchenMateCart.fmtPKR(discount);
        }
    }

    function renderAccountPanel(tab){
        var user = KitchenMateAuth.getUser();
        if(!user) return;

        var profileEl = document.getElementById('accountProfile');
        if(profileEl){
            profileEl.innerHTML =
                '<div class="account-avatar">' + KitchenMateAuth.getInitials(user.name) + '</div>' +
                '<h3>' + KitchenMateAuth.getDisplayName() + '</h3>' +
                '<span class="member-tag">⭐ Gold Member</span>' +
                '<div class="account-details">' +
                    '<div><span>Member ID</span><strong>' + user.memberId + '</strong></div>' +
                    (user.email ? '<div><span>Email</span><strong>' + user.email + '</strong></div>' : '') +
                    (user.phone ? '<div><span>Phone</span><strong>+92 ' + user.phone + '</strong></div>' : '') +
                    '<div><span>Member since</span><strong>' + new Date(user.joined).toLocaleDateString('en-PK', {month:'long', year:'numeric'}) + '</strong></div>' +
                '</div>' +
                '<div class="perks-grid">' +
                    '<div class="perk-card"><span>🎁</span><strong>10% Off</strong><small>Every order</small></div>' +
                    '<div class="perk-card"><span>🚀</span><strong>Fast Reorder</strong><small>One-click</small></div>' +
                    '<div class="perk-card"><span>📋</span><strong>Order History</strong><small>Track past orders</small></div>' +
                    '<div class="perk-card"><span>💬</span><strong>Priority Support</strong><small>Members first</small></div>' +
                '</div>';
        }

        var ordersEl = document.getElementById('accountOrders');
        if(ordersEl){
            var orders = KitchenMateAuth.getOrders();
            if(!orders.length){
                ordersEl.innerHTML = '<div class="account-empty">No orders yet. Start ordering to see your history here!</div>';
            } else {
                ordersEl.innerHTML = orders.map(function(o){
                    var items = o.items.map(function(i){ return i.qty + '× ' + i.name; }).join(', ');
                    var date = new Date(o.date).toLocaleDateString('en-PK', {day:'numeric', month:'short', year:'numeric'});
                    return '<div class="order-history-card">' +
                        '<div class="order-history-top">' +
                            '<span class="order-id">' + o.id + '</span>' +
                            '<span class="order-date">' + date + '</span>' +
                        '</div>' +
                        '<p class="order-items">' + items + '</p>' +
                        '<div class="order-history-bottom">' +
                            '<strong>' + KitchenMateCart.fmtPKR(o.total) + '</strong>' +
                            '<button class="reorder-btn" data-order="' + o.id + '">↻ Reorder</button>' +
                        '</div>' +
                    '</div>';
                }).join('');
                ordersEl.querySelectorAll('.reorder-btn').forEach(function(btn){
                    btn.addEventListener('click', function(){
                        if(KitchenMateAuth.reorder(btn.getAttribute('data-order'))){
                            closeAccountPanel();
                            showWelcome(KitchenMateAuth.getShortName());
                            if(window.KitchenMateCart && KitchenMateCart._triggerUpdate){
                                KitchenMateCart._triggerUpdate();
                            } else if(typeof renderCart === 'function'){
                                renderCart(KitchenMateCart.getCart());
                            }
                            var cartDrawer = document.getElementById('cartDrawer');
                            var cartOverlay = document.getElementById('cartOverlay');
                            if(cartDrawer && cartOverlay){
                                cartDrawer.classList.add('open');
                                cartOverlay.classList.add('open');
                                document.body.style.overflow = 'hidden';
                            }
                        }
                    });
                });
            }
        }

        document.querySelectorAll('[data-account-tab]').forEach(function(t){
            t.classList.toggle('active', t.getAttribute('data-account-tab') === tab);
        });
        document.querySelectorAll('.account-tab-panel').forEach(function(p){
            p.classList.toggle('active', p.id === 'accountTab' + tab.charAt(0).toUpperCase() + tab.slice(1));
        });
    }

    function openAccountPanel(tab){
        renderAccountPanel(tab || 'profile');
        if(accountPanel) accountPanel.classList.add('open');
        if(accountOverlay) accountOverlay.classList.add('open');
        if(userDropdown) userDropdown.classList.remove('open');
        document.body.style.overflow = 'hidden';
    }

    function closeAccountPanel(){
        if(accountPanel) accountPanel.classList.remove('open');
        if(accountOverlay) accountOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    KitchenMateAuth.init({
        onLogin: function(user){
            updateNavbar();
            closeModal();
            showWelcome(KitchenMateAuth.getShortName());
        },
        onLogout: function(){
            updateNavbar();
            closeAccountPanel();
            if(userDropdown) userDropdown.classList.remove('open');
        }
    });

    if(openBtn) openBtn.addEventListener('click', function(e){ e.preventDefault(); openModal('signin'); });
    if(closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function(e){ if(e.target === modal) closeModal(); });
    if(goSignup) goSignup.addEventListener('click', function(e){ e.preventDefault(); switchTab('signup'); });
    if(goSignin) goSignin.addEventListener('click', function(e){ e.preventDefault(); switchTab('signin'); });

    signinMethodTabs.forEach(function(tab){
        tab.addEventListener('click', function(){
            setSigninMethod(tab.getAttribute('data-signin-method'));
        });
    });
    setSigninMethod('email');

    if(userMenuBtn){
        userMenuBtn.addEventListener('click', function(e){
            e.stopPropagation();
            userDropdown.classList.toggle('open');
        });
    }
    document.addEventListener('click', function(){
        if(userDropdown) userDropdown.classList.remove('open');
    });

    var signOutBtn = document.getElementById('signOutBtn');
    if(signOutBtn){
        signOutBtn.addEventListener('click', function(e){
            e.preventDefault();
            KitchenMateAuth.signOut();
        });
    }

    document.querySelectorAll('[data-open-account]').forEach(function(link){
        link.addEventListener('click', function(e){
            e.preventDefault();
            openAccountPanel(link.getAttribute('data-open-account'));
        });
    });

    document.querySelectorAll('[data-account-tab]').forEach(function(tab){
        tab.addEventListener('click', function(){
            renderAccountPanel(tab.getAttribute('data-account-tab'));
        });
    });

    if(accountCloseBtn) accountCloseBtn.addEventListener('click', closeAccountPanel);
    if(accountOverlay) accountOverlay.addEventListener('click', closeAccountPanel);

    document.getElementById('signinForm').addEventListener('submit', function(e){
        e.preventDefault();
        var password = document.getElementById('signinPassword').value;
        if(password.length < 4){
            alert('Please enter your password.');
            return;
        }
        var identifier;
        if(currentSigninMethod === 'email'){
            identifier = document.getElementById('signinEmail').value.trim();
            if(!identifier || identifier.indexOf('@') === -1){
                alert('Please enter a valid email address.');
                return;
            }
        } else {
            identifier = document.getElementById('signinPhone').value.trim();
            if(!identifier || identifier.replace(/\D/g,'').length < 9){
                alert('Please enter a valid phone number.');
                return;
            }
        }
        KitchenMateAuth.signIn({ method: currentSigninMethod, identifier: identifier, password: password });
        e.target.reset();
    });

    document.getElementById('signupForm').addEventListener('submit', function(e){
        e.preventDefault();
        var name = document.getElementById('signupName').value.trim();
        var email = document.getElementById('signupEmail').value.trim();
        var phone = document.getElementById('signupPhone').value.trim();
        var password = document.getElementById('signupPassword').value;
        if(!name || !email || !phone || password.length < 6){
            alert('Please fill all fields. Password must be at least 6 characters.');
            return;
        }
        KitchenMateAuth.registerAccount({ name: name, email: email, phone: phone, password: password });
        e.target.reset();
    });

    document.addEventListener('keydown', function(e){
        if(e.key === 'Escape'){
            if(modal.classList.contains('active')) closeModal();
            if(accountPanel && accountPanel.classList.contains('open')) closeAccountPanel();
        }
    });

    updateNavbar();
    window.KitchenMateAuthUI = { updateNavbar: updateNavbar, updateMemberBadge: updateMemberBadge, openAccountPanel: openAccountPanel };
})();
