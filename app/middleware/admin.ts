export default defineNuxtRouteMiddleware(()=> { 
    const token= useCookie('token')

    function lireToken(token: string): {sub: string; role: string; exp:number} | null {
    try {
        const payload = token.split('.')[1]
        if (!payload) return null
        return JSON.parse(atob(payload))
        
    } catch (error) {
         
        return null
    }}
    if(!token.value){
    return navigateTo('/connexion')}

        const JwtToken = lireToken(token.value)
        const role = JwtToken?.role
        const maintenant = Math.floor(Date.now() / 1000)
        if(!JwtToken || JwtToken.exp<maintenant || role !== 'ADMIN'){
            token.value=null
            return navigateTo('/connexion')
        }
        
         
             
        
    }

    
 )