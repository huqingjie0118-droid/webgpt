const tools = {
  namespaced: true,
  state: {
    switchValue:false
  },
  mutations: {
    SAVE_SWITCHVALUE: (state, params) => {
      state.switchValue = params;
    },
  },
  actions: {

  },
};
export default tools;
