export default defineNuxtRouteMiddleware(()=> { 
    const token= useCookie('token')

    function lireToken(token: string): {sub: string; role: string} | null {
    try {
        const payload = token.split('.')[1]
        if (!payload) return null
        const json = atob(payload)
        return  JSON.parse(json)
        
    } catch (error) {
        console.error(error)
        return null
    }}
    if(!token.value){
    return navigateTo('/connexion')}

    
    

      
        const JwtToken = lireToken(token.value)
        const role = JwtToken?.role
        if (role !== "ADMIN"){
            return navigateTo('/acceuil')}
             
        
    }

    
 )