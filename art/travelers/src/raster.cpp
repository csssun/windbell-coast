#include <cmath>
#include <algorithm>
using namespace std;
struct V{float x,y,z,u,v,w,col;};
extern "C" void render(V* p,int* f,int count,int W,int H,float* depth,unsigned char* rgb,float *uv,unsigned char *map){
for(int i=0;i<count;i++,f+=3){
 V a=p[f[0]],b=p[f[1]],c=p[f[2]];
 float bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,d=bx*cy-by*cx;
 if(abs(d)<.00001)continue;
 int x0=max(0,(int)ceil(min({a.x,b.x,c.x}))),x1=min(W-1,(int)max({a.x,b.x,c.x}));
 int y0=max(0,(int)ceil(min({a.y,b.y,c.y}))),y1=min(H-1,(int)max({a.y,b.y,c.y}));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
 float s=((x-a.x)*cy-(y-a.y)*cx)/d,t=((y-a.y)*bx-(x-a.x)*by)/d,r=1-s-t;
 if(min({r,s,t})<-.00001)continue;
 int k=y*W+x;
 float z=a.z*r+b.z*s+c.z*t;
 if(z<=depth[k])continue;
 depth[k]=z;
 float u=a.u*r+b.u*s+c.u*t,v=a.v*r+b.v*s+c.v*t,w=a.w*r+b.w*s+c.w*t;
 float lum=(-.42*u+.65*v+.63*w)*(v<0?-1:1);
 float l=.88+.14*lum+.048*clamp((lum-.12)*3.,0.,1.);
 int pixel=0;
 if(uv){
    int tx=clamp(int(2048*(uv[2*f[0]]*r+uv[2*f[1]]*s+uv[2*f[2]]*t)),0,2047);
    int ty=clamp(int(2048*(1-uv[2*f[0]+1]*r-uv[2*f[1]+1]*s-uv[2*f[2]+1]*t)),0,2047);
    pixel=3*(ty*2048+tx);
 }
 for(int j=0;j<3;j++)rgb[k*3+j]=clamp(int((r*(((int)a.col>>(16-8*j))&255)+s*(((int)b.col>>(16-8*j))&255)+t*(((int)c.col>>(16-8*j))&255))*l*(uv?map[pixel+j]/255.f:1.f)+pow(1-min(1.f,abs(v)),4)*27),0,255);
}
}
for(int k=W;k<W*(H-1);k++)if(depth[k]>-5 && depth[k]-min({depth[k-1],depth[k+1],depth[k+W],depth[k-W]})>.012)
 for(int j=0;j<3;j++)rgb[k*3+j]*=.48;
}
