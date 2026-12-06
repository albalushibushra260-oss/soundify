const{app,BrowserWindow}=require('electron'),express=require('express'),path=require('path'),PORT=47171;
app.whenReady().then(()=>express().use(express.static(path.join(__dirname,'www'))).listen(PORT,'127.0.0.1',()=>{
 new BrowserWindow({width:1200,height:780,backgroundColor:'#120b1f',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),webPreferences:{autoplayPolicy:'no-user-gesture-required'}}).loadURL('http://127.0.0.1:'+PORT)}));
app.on('window-all-closed',()=>app.quit());
