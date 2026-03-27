import "dotenv/config";
console.log("CLIENT ID:", process.env.META_CLIENT_ID);
const authorizeUrl = "https://www.facebook.com/v19.0/dialog/oauth?client_id=" + process.env.META_CLIENT_ID + "&redirect_uri=http%3A%2F%2Flocalhost%3A4000%2Fapi%2Fplatforms%2Finstagram%2Fcallback&state=dGVzd&scope=instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement";
console.log("URL:", authorizeUrl);
