import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
export async function POST(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({error:"Unauthorized"},{status:401});
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({error:"Файл не найден"},{status:400});
  if (file.size > 8*1024*1024) return NextResponse.json({error:"Максимальный размер файла — 8 МБ"},{status:400});
  if (!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)) return NextResponse.json({error:"Разрешены JPG, PNG, WEBP и GIF"},{status:400});
  const ext = file.type.split("/")[1].replace("jpeg","jpg");
  const path = `${crypto.randomUUID()}.${ext}`;
  const {error}=await supabaseAdmin().storage.from("giveaway-media").upload(path,Buffer.from(await file.arrayBuffer()),{contentType:file.type,upsert:false});
  if(error) return NextResponse.json({error:error.message},{status:500});
  const {data}=supabaseAdmin().storage.from("giveaway-media").getPublicUrl(path);
  return NextResponse.json({url:data.publicUrl});
}
