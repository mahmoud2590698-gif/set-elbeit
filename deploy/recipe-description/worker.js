// Optional service: fixed upstream, public metadata, no user files or cookies.
export default {
  async fetch(request,env) {
    const origin=request.headers.get('origin');
    if(!origin||origin!==env.APP_ORIGIN)return new Response(null,{status:403});
    const headers={'access-control-allow-origin':origin,'cache-control':'no-store','vary':'Origin'};
    const fail=status=>new Response(null,{headers,status});
    const url=new URL(request.url),id=url.searchParams.get('id');
    if(request.method!=='GET'||url.pathname!=='/description'||!/^[A-Za-z0-9_-]{11}$/.test(id||''))return fail(400);
    if(!env.YOUTUBE_API_KEY)return fail(503);
    if(env.LIMITER && !(await env.LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'other'})).success)return fail(429);
    const query=new URLSearchParams({part:'snippet,contentDetails',fields:'items(snippet(title,description),contentDetails(duration))',id,key:env.YOUTUBE_API_KEY});
    try {
      const response=await fetch('https://www.googleapis.com/youtube/v3/videos?'+query,{redirect:'error',signal:AbortSignal.timeout(9000)});
      if(!response.ok)return fail(502);
      const video=(await response.json()).items?.[0];
      if(!video?.snippet)return fail(404);
      return Response.json({title:video.snippet.title,description:video.snippet.description,duration:video.contentDetails?.duration},{headers});
    }catch{return fail(502)}
  }
};
