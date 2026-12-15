const MembershipService = {
    getAll: function (onSuccess, onError) { RestClient.get('memberships', onSuccess, onError); },
    create: function (plan, onSuccess, onError) { RestClient.post('memberships', plan, onSuccess, onError); },
    update: function (id, plan, onSuccess, onError) { RestClient.put('memberships/' + id, plan, onSuccess, onError); },
    remove: function (id, onSuccess, onError) { RestClient.delete('memberships/' + id, onSuccess, onError); }
};