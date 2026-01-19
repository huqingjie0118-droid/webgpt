<template>
  <login-page app-context="user" user-landing-path="/" admin-landing-path="/sysMgr" />
</template>

<script>
import LoginPage from "@shared/components/login/LoginPage.vue";

export default {
  name: "Login",
  components: { LoginPage },
};
</script>
