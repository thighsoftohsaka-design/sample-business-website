var KitchenMateAuth = (function(){
    var STORAGE_USER = 'kitchenmate_user';
    var STORAGE_ORDERS = 'kitchenmate_orders';
    var MEMBER_DISCOUNT = 0.10;
    var user = null;
    var orders = [];
    var callbacks = { onLogin: null, onLogout: null };

    function load(){
        try {
            var saved = localStorage.getItem(STORAGE_USER);
            user = saved ? JSON.parse(saved) : null;
        } catch(e){ user = null; }
        try {
            var savedOrders = localStorage.getItem(STORAGE_ORDERS);
            orders = savedOrders ? JSON.parse(savedOrders) : [];
        } catch(e){ orders = []; }
    }

    function saveUser(){
        try {
            if(user) localStorage.setItem(STORAGE_USER, JSON.stringify(user));
            else localStorage.removeItem(STORAGE_USER);
        } catch(e){}
    }

    function saveOrders(){
        try {
            localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
        } catch(e){}
    }

    function getUser(){ return user; }
    function isLoggedIn(){ return !!user; }
    function getMemberDiscount(){ return isLoggedIn() ? MEMBER_DISCOUNT : 0; }

    function getInitials(name){
        if(!name) return '?';
        var parts = name.trim().split(/\s+/);
        if(parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.charAt(0).toUpperCase();
    }

    function getDisplayName(){
        if(!user) return '';
        return user.name || user.email || user.phone || 'Member';
    }

    function getShortName(){
        var name = getDisplayName();
        return name.split(' ')[0];
    }

    function signUp(data){
        user = {
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            phone: data.phone.replace(/\D/g, ''),
            joined: new Date().toISOString(),
            memberId: 'KM-' + Date.now().toString(36).toUpperCase()
        };
        saveUser();
        if(callbacks.onLogin) callbacks.onLogin(user);
        return user;
    }

    function signIn(data){
        var existing = null;
        try {
            var reg = localStorage.getItem('kitchenmate_accounts');
            var accounts = reg ? JSON.parse(reg) : [];
            if(data.method === 'email'){
                existing = accounts.find(function(a){
                    return a.email === data.identifier.toLowerCase();
                });
            } else {
                var phone = data.identifier.replace(/\D/g, '');
                existing = accounts.find(function(a){
                    return a.phone === phone;
                });
            }
        } catch(e){}

        if(existing){
            user = {
                name: existing.name,
                email: existing.email,
                phone: existing.phone,
                joined: existing.joined,
                memberId: existing.memberId
            };
        } else {
            user = {
                name: data.method === 'email' ? data.identifier.split('@')[0] : 'Member',
                email: data.method === 'email' ? data.identifier.toLowerCase() : '',
                phone: data.method === 'phone' ? data.identifier.replace(/\D/g, '') : '',
                joined: new Date().toISOString(),
                memberId: 'KM-' + Date.now().toString(36).toUpperCase()
            };
        }
        saveUser();
        if(callbacks.onLogin) callbacks.onLogin(user);
        return user;
    }

    function registerAccount(data){
        try {
            var reg = localStorage.getItem('kitchenmate_accounts');
            var accounts = reg ? JSON.parse(reg) : [];
            var entry = {
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                phone: data.phone.replace(/\D/g, ''),
                joined: new Date().toISOString(),
                memberId: 'KM-' + Date.now().toString(36).toUpperCase()
            };
            accounts.push(entry);
            localStorage.setItem('kitchenmate_accounts', JSON.stringify(accounts));
            user = entry;
            saveUser();
            if(callbacks.onLogin) callbacks.onLogin(user);
            return user;
        } catch(e){
            return signUp(data);
        }
    }

    function signOut(){
        user = null;
        saveUser();
        if(callbacks.onLogout) callbacks.onLogout();
    }

    function saveOrder(cart, total){
        if(!user || !cart.length) return;
        var order = {
            id: 'ORD-' + Date.now(),
            date: new Date().toISOString(),
            items: cart.map(function(i){ return { name: i.name, price: i.price, qty: i.qty }; }),
            total: total
        };
        orders.unshift(order);
        if(orders.length > 20) orders = orders.slice(0, 20);
        saveOrders();
        return order;
    }

    function getOrders(){
        return orders.slice();
    }

    function reorder(orderId){
        var order = orders.find(function(o){ return o.id === orderId; });
        if(!order || !window.KitchenMateCart) return false;
        order.items.forEach(function(item){
            for(var i = 0; i < item.qty; i++){
                KitchenMateCart.addItem(item.name, item.price);
            }
        });
        return true;
    }

    function init(opts){
        callbacks.onLogin = opts && opts.onLogin;
        callbacks.onLogout = opts && opts.onLogout;
        load();
    }

    return {
        init: init,
        signIn: signIn,
        signUp: signUp,
        registerAccount: registerAccount,
        signOut: signOut,
        getUser: getUser,
        isLoggedIn: isLoggedIn,
        getMemberDiscount: getMemberDiscount,
        getInitials: getInitials,
        getDisplayName: getDisplayName,
        getShortName: getShortName,
        saveOrder: saveOrder,
        getOrders: getOrders,
        reorder: reorder
    };
})();
