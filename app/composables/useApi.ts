export const useApi = () => {
  const config = useRuntimeConfig();
  const token = useCookie("token");

  return $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }) {
      if (token.value) {
        options.headers.set("Authorization", `Bearer ${token.value}`);
      }
    },
    onResponseError({ response }) {  //Après 1 jour, le token expire. Ton AuthGuard renvoie une 401. Sans gestion, l’utilisateur voit une erreur incompréhensible. Il faut intercepter cette 401 dans useApi avec un hook onResponseError
      if (response.status === 401) {
        token.value = null
        navigateTo('/connexion')
      }
    },
  });
  
};

// → token stocké dans useCookie('token')

// Requête vers route protégée
// → useApi lit useCookie('token')
// → ajoute Authorization: Bearer eyJ... dans l'en-tête
// → AuthGuard vérifie le token → 200
