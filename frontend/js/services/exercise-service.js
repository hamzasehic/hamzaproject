const ExerciseService = {
    getOptions: function (onSuccess, onError) {
        RestClient.get('exercises/options', onSuccess, onError);
    },
    search: function (muscle, difficulty, onSuccess, onError) {
        let url = 'exercises?muscle=' + encodeURIComponent(muscle);
        if (difficulty) {
            url += '&difficulty=' + encodeURIComponent(difficulty);
        }
        RestClient.get(url, onSuccess, onError);
    }
};