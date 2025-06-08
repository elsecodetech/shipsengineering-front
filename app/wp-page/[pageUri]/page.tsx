import React from 'react'
import { getPageContent } from '@/lib/api';
import { FadeIn } from '@/components/animations/fade-in';

export default async function Page({params}) {

    const { pageUri } = params;
console.log("Page URI:", pageUri);
const data =await getPageContent(pageUri);
console.log("Page Data:", data);
  return (
    <div>
        <div>
               <FadeIn className={"container mx-auto px-4 py-16 md:px-6 md:py-16 text-center"}>
          
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">{data.pageBy.title}</h1>
          </FadeIn>
        </div>
        <FadeIn className="container mx-auto px-4 py-16 md:px-6 md:py-24">
                    <div className=''>
     <div
            className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:text-sky-600 prose-img:rounded-xl dark:prose-a:text-sky-400"
            dangerouslySetInnerHTML={{ __html: data.pageBy.content }}
          />
        </div>
        </FadeIn>

   
    </div>
  )
}

