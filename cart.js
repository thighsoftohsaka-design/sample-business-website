var KitchenMateCart = (function(){
    var STORAGE_KEY = 'kitchenmate_cart';
    var cart = [];
    var callbacks = { onUpdate: null, onAdd: null };

    function load(){
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            cart = saved ? JSON.parse(saved) : [];
        } catch(e){
            cart = [];
        }
    }

    function save(){
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch(e){}
    }

    function notify(){
        save();
        if(callbacks.onUpdate) callbacks.onUpdate(cart);
    }

    function _triggerUpdate(){
        notify();
    }

    function calcTotals(cartData){
        cartData = cartData || cart;
        var subtotal = cartData.reduce(function(sum, i){ return sum + (i.price * i.qty); }, 0);
        var memberDiscount = 0;
        if(window.KitchenMateAuth && KitchenMateAuth.isLoggedIn()){
            memberDiscount = subtotal * KitchenMateAuth.getMemberDiscount();
        }
        var afterDiscount = subtotal - memberDiscount;
        var tax = afterDiscount * 0.17;
        var total = afterDiscount + tax;
        return { subtotal: subtotal, memberDiscount: memberDiscount, tax: tax, total: total };
    }

    function fmtPKR(amount){
        return 'Rs. ' + Math.round(amount).toLocaleString('en-PK');
    }

    function getCart(){
        return cart.slice();
    }

    function addItem(name, price, btn, card){
        var existing = cart.find(function(item){ return item.name === name; });
        if(existing){
            existing.qty++;
        } else {
            cart.push({ name: name, price: price, qty: 1 });
        }
        notify();
        if(callbacks.onAdd) callbacks.onAdd(name, btn, card);
    }

    function changeQty(name, delta){
        var item = cart.find(function(i){ return i.name === name; });
        if(!item) return;
        item.qty += delta;
        if(item.qty <= 0){
            cart = cart.filter(function(i){ return i.name !== name; });
        }
        notify();
    }

    function removeItem(name){
        cart = cart.filter(function(i){ return i.name !== name; });
        notify();
    }

    function clearCart(){
        cart = [];
        notify();
    }

    function getCount(){
        return cart.reduce(function(s, i){ return s + i.qty; }, 0);
    }

    function init(opts){
        callbacks.onUpdate = opts && opts.onUpdate;
        callbacks.onAdd = opts && opts.onAdd;
        load();
        notify();
    }

    return {
        init: init,
        addItem: addItem,
        changeQty: changeQty,
        removeItem: removeItem,
        clearCart: clearCart,
        getCart: getCart,
        getCount: getCount,
        fmtPKR: fmtPKR,
        calcTotals: calcTotals,
        _triggerUpdate: _triggerUpdate
    };
})();
