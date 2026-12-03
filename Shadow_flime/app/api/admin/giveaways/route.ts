import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({error:"Unauthorized"},{status:401});
  const { data, error } = await supabaseAdmin().from("giveaways").select("*,participants(id,nickname,created_at)").order("created_at",{ascending:false});
  if (error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({giveaways:data});
}
export async function POST(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body = await req.json();
  const title = String(body.title || "").trim().slice(0,100);
  const description = String(body.description || "").trim().slice(0,1000);
  const capacity = Number(body.capacity);
  const mediaUrl = String(body.media_url || "").trim().slice(0,1000);
  if (!title || !Number.isInteger(capacity) || capacity < 1 || capacity > 100000) {
    return NextResponse.json({error:"Укажите название и лимит от 1 до 100000"},{status:400});
  }
  const db = supabaseAdmin();
  await db.from("giveaways").update({status:"archived"}).eq("status","active");
  const {data,error} = await db.from("giveaways").insert({title,description,capacity,media_url:mediaUrl || null,status:"active"}).select().single();
  if(error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({giveaway:data});
}
